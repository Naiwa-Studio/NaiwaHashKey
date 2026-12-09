import assert from "node:assert/strict";
import test from "node:test";
import { spawn } from "node:child_process";
import { copyFileSync, mkdtempSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectArchive } from "../src/core/archive.ts";
import { createMcpServer, isDirectCliExecution, sanitizeMcpErrorMessage } from "../src/mcp/server.ts";
import { pathToFileURL } from "node:url";

interface RpcReply { id?: number; result?: { structuredContent?: Record<string, unknown>; tools?: unknown[]; protocolVersion?: string }; error?: { code?: number; message: string } }
async function rpc(lines: string[]): Promise<RpcReply[]> {
  const child = spawn(process.execPath, ["src/mcp/server.ts"], { stdio: ["pipe", "pipe", "pipe"] });
  child.stdin.end(lines.join("\n") + "\n");
  let out = "";
  child.stdout.on("data", (chunk) => out += chunk);
  await new Promise((resolve, reject) => { child.on("close", resolve); child.on("error", reject); setTimeout(() => { child.kill(); resolve(null); }, 15000); });
  return out.trim().split("\n").filter(Boolean).map((line) => JSON.parse(line));
}
function call(id:number,name:string,args:Record<string,unknown>): string { return JSON.stringify({jsonrpc:"2.0",id,method:"tools/call",params:{name,arguments:args}}); }

test("MCP in-process handler initializes and lists seven tools", async () => {
  const server = createMcpServer();
  const init = await server.handle({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal((init?.result as {protocolVersion:string}).protocolVersion, "2024-11-05");
  const tools = await server.handle({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  assert.equal((tools?.result as {tools: unknown[]}).tools.length, 7);
});

test("MCP stdio extract_hash, crack, polling get_job, wordlists and history work end-to-end", async () => {
  const replies = await rpc([
    JSON.stringify({jsonrpc:"2.0",id:1,method:"initialize",params:{}}),
    call(2,"extract_hash",{file_path:"tests/fixtures/mhe-off-copy.7z"}),
    call(3,"crack",{file_path:"tests/fixtures/mhe-off-copy.7z",candidates:["wrong","secret123"]}),
    call(4,"list_wordlists",{}),
    call(5,"list_history",{}),
  ]);
  assert.equal(replies[0].result?.protocolVersion, "2024-11-05");
  const extracted = replies[1].result?.structuredContent;
  assert.equal(extracted?.archiveFormat, "7z");
  assert.match(String(extracted?.hashString), /^\$7z\$/);
  const started = replies[2].result?.structuredContent;
  assert.equal(started?.status, "running");
  assert.equal(typeof started?.job_id, "string");
  assert.equal((replies[3].result?.structuredContent?.wordlists as unknown[]).length >= 3, true);
  assert.equal(Array.isArray(replies[4].result?.structuredContent?.history), true);
});

test("MCP invalid tools and invalid args return JSON-RPC errors; cancel_job is accepted", async () => {
  const replies = await rpc([
    call(1,"does_not_exist",{}),
    call(2,"extract_hash",{}),
    call(3,"cancel_job",{job_id:"missing"}),
  ]);
  assert.equal(replies.every((reply) => reply.error), true);
  assert.match(replies[0].error!.message, /未知/);
  assert.match(replies[1].error!.message, /file_path/);
  assert.match(replies[2].error!.message, /job_id/);
});

test("MCP runtime JSON-RPC validation rejects null, arrays, primitives, and malformed envelopes", async () => {
  const server = createMcpServer();
  for (const value of [null, [], 3, "x", { jsonrpc: "1.0", id: 1, method: "ping" }, { jsonrpc: "2.0", id: 2 }, { jsonrpc: "2.0", id: 3, method: 4 }]) {
    const reply = await server.handle(value);
    assert.equal(reply?.error?.code, -32600);
  }
});

test("MCP rejects symlinks/directories and sanitizes host paths from errors", async () => {
  const server = createMcpServer();
  const linkPath = "tests/fixtures/mcp-link-test.7z";
  try { unlinkSync(linkPath); } catch {}
  symlinkSync("mhe-off-copy.7z", linkPath);
  for (const filePath of ["tests", "tests/fixtures", linkPath]) {
    const reply = await server.handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "extract_hash", arguments: { file_path: filePath } } });
    assert.equal(Boolean(reply?.error), true);
    assert.equal((reply?.error?.message ?? "").includes(process.cwd()), false);
    assert.equal((reply?.error?.message ?? "").includes("/home/"), false);
  }
  try { unlinkSync(linkPath); } catch {}
});

test("MCP publishes the complete crack input schema", async () => {
  const server = createMcpServer();
  const reply = await server.handle({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
  const tools = (reply?.result as { tools: Array<{ name: string; inputSchema: { properties: Record<string, unknown> } }> }).tools;
  const crack = tools.find((tool) => tool.name === "crack");
  assert.ok(crack);
  for (const key of ["file_path", "engine", "device_mode", "workload_profile", "attack_mode", "candidates", "wordlist_ids", "mask", "custom1", "custom2", "custom3", "custom4", "bruteforce", "rules", "max_attempts"]) {
    assert.equal(key in crack.inputSchema.properties, true, key);
  }
});

test("MCP stdio rejects request lines over the 1 MiB bound without parsing them", async () => {
  const oversized = `{${"x".repeat(1024 * 1024 + 8)}}`;
  const replies = await rpc([oversized]);
  assert.equal(replies.length, 1);
  assert.equal(replies[0].error?.code, -32600);
});

async function callToolInProcess(server: ReturnType<typeof createMcpServer>, id: number, name: string, args: Record<string, unknown>): Promise<RpcReply> {
  return await server.handle({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } }) as RpcReply;
}

test("MCP rejects paths outside the default workspace root and outside an explicit allowedRoot", async () => {
  const outsideDefault = await callToolInProcess(createMcpServer(), 1, "extract_hash", { file_path: "/etc/passwd" });
  assert.equal(Boolean(outsideDefault.error), true);
  assert.equal(outsideDefault.error!.message.includes("/etc/passwd"), false);

  const root = mkdtempSync(join(tmpdir(), "naiwahashkey-mcp-root-"));
  try {
    copyFileSync("tests/fixtures/mhe-off-copy.7z", join(root, "inside.7z"));
    const server = createMcpServer({ allowedRoot: root });
    const inside = await callToolInProcess(server, 2, "extract_hash", { file_path: "inside.7z" });
    assert.equal(inside.error, undefined);
    assert.equal(inside.result?.structuredContent?.archiveFormat, "7z");
    const outside = await callToolInProcess(server, 3, "extract_hash", { file_path: join(process.cwd(), "tests/fixtures/mhe-off-copy.7z") });
    assert.equal(Boolean(outside.error), true);
    assert.match(outside.error!.message, /范围|file_path/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("MCP archive slices continue reading the original open file handle after path replacement", async () => {
  const root = mkdtempSync(join(tmpdir(), "naiwahashkey-mcp-toctou-"));
  const archivePath = join(root, "archive.7z");
  const backupPath = join(root, "archive.original");
  try {
    copyFileSync("tests/fixtures/mhe-off-copy.7z", archivePath);
    const server = createMcpServer({
      allowedRoot: root,
      inspectArchive: async (blob, fileName) => {
        renameSync(archivePath, backupPath);
        writeFileSync(archivePath, "replacement that is not a 7z archive");
        try {
          return await inspectArchive(blob, fileName);
        } finally {
          unlinkSync(archivePath);
          renameSync(backupPath, archivePath);
        }
      },
    });
    const reply = await callToolInProcess(server, 1, "extract_hash", { file_path: "archive.7z" });
    assert.equal(reply.error, undefined);
    assert.equal(reply.result?.structuredContent?.crackable, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("MCP cancellation during an in-flight verification always wins over a late match", async () => {
  let resolveVerification!: (value: boolean) => void;
  let verificationStarted = false;
  const verification = new Promise<boolean>((resolve) => { resolveVerification = resolve; });
  const server = createMcpServer({
    verifyCandidate: async () => {
      verificationStarted = true;
      return await verification;
    },
  });
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    candidates: ["secret123"],
  });
  assert.equal(started.error, undefined);
  const jobId = String(started.result?.structuredContent?.job_id);
  for (let index = 0; index < 100 && !verificationStarted; index += 1) await new Promise((resolve) => setTimeout(resolve, 2));
  assert.equal(verificationStarted, true);

  const cancel = await callToolInProcess(server, 2, "cancel_job", { job_id: jobId });
  assert.equal(cancel.error, undefined);
  resolveVerification(true);

  let finalStatus = "";
  for (let index = 0; index < 100; index += 1) {
    const polled = await callToolInProcess(server, 3, "get_job", { job_id: jobId });
    finalStatus = String(polled.result?.structuredContent?.status ?? "");
    if (finalStatus === "cancelled" || finalStatus === "found") break;
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  assert.equal(finalStatus, "cancelled");
  assert.notEqual(finalStatus, "found");
});

test("MCP error sanitization strips POSIX, Windows drive, and Windows UNC paths", () => {
  const sanitized = sanitizeMcpErrorMessage("failed /home/alice/secret.zip; C:\\Users\\alice\\secret.zip; \\\\host\\share\\a.zip");
  assert.equal(sanitized.includes("/home/alice"), false);
  assert.equal(sanitized.includes("C:\\Users"), false);
  assert.equal(sanitized.includes("\\\\host\\share"), false);
  assert.equal(sanitized.includes("secret.zip"), false);
});

test("MCP detect_engine reports cpu always available and probes gpu-local/gpu-remote when no engine is given", async () => {
  const server = createMcpServer({
    detectHashcat: async () => ({ available: true, version: "hashcat 7.0.0", devices: [{ id: 0, name: "Fake GPU", type: "gpu" as const }], gpuAvailable: true }),
  });
  const reply = await callToolInProcess(server, 1, "detect_engine", {});
  assert.equal(reply.error, undefined);
  const result = reply.result?.structuredContent as Record<string, { available: boolean }>;
  assert.equal(result.cpu.available, true);
  assert.equal(result["gpu-local"].available, true);
  assert.equal(result["gpu-remote"].available, false);
});

test("MCP detect_engine with an explicit engine only probes that engine", async () => {
  const server = createMcpServer({
    detectHashcat: async () => ({ available: false, version: null, devices: [], gpuAvailable: false }),
  });
  const reply = await callToolInProcess(server, 1, "detect_engine", { engine: "gpu-local" });
  assert.equal(reply.error, undefined);
  const result = reply.result?.structuredContent as Record<string, { available: boolean }>;
  assert.equal(result["gpu-local"].available, false);
  assert.equal("gpu-remote" in result, false);
});

test("MCP crack with engine gpu-local delegates to runHashcatJob, caps candidates via --limit, and supports cancellation", async () => {
  let capturedLimit: number | undefined;
  let capturedDeviceMode: string | undefined;
  let cancelCalled = false;
  const server = createMcpServer({
    hashcatBin: "fake-hashcat",
    detectHashcat: async (bin) => {
      assert.equal(bin, "fake-hashcat");
      return { available: true, version: "hashcat 7.0.0", devices: [{ id: 0, name: "Fake GPU", type: "gpu" as const }], gpuAvailable: true };
    },
    runHashcatJob: (opts) => {
      capturedLimit = opts.limit;
      capturedDeviceMode = opts.deviceMode;
      let resolveResult!: (value: unknown) => void;
      const result = new Promise((resolve) => { resolveResult = resolve; });
      return {
        result: result as never,
        cancel: () => {
          cancelCalled = true;
          resolveResult({ status: "cancelled", tried: 1, total: opts.limit ?? 0, elapsedMs: 5, avgSpeed: 1 });
        },
        pause: () => false,
        resume: () => false,
      };
    },
  });
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    engine: "gpu-local",
    candidates: ["wrong", "secret123"],
  });
  assert.equal(started.error, undefined);
  assert.equal(capturedLimit, 2);
  assert.equal(capturedDeviceMode, "gpu");
  const jobId = String(started.result?.structuredContent?.job_id);
  const cancelled = await callToolInProcess(server, 2, "cancel_job", { job_id: jobId });
  assert.equal(cancelled.error, undefined);
  assert.equal(cancelCalled, true);
  assert.equal(cancelled.result?.structuredContent?.status, "cancelled");
  const history = await callToolInProcess(server, 3, "list_history", {});
  const entries = history.result?.structuredContent?.history as Array<Record<string, unknown>>;
  assert.equal(entries.some((entry) => entry.jobId === jobId && entry.engine === "gpu-local" && entry.status === "cancelled"), true);
});

test("MCP crack with engine gpu-local reports a found password through get_job", async () => {
  const server = createMcpServer({
    detectHashcat: async () => ({ available: true, version: "hashcat 7.0.0", devices: [], gpuAvailable: true }),
    runHashcatJob: (opts) => ({
      result: Promise.resolve({ status: "found" as const, password: "secret123", tried: 2, total: opts.limit ?? 2, elapsedMs: 5, avgSpeed: 1 }),
      cancel: () => {},
      pause: () => false,
      resume: () => false,
    }),
  });
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    engine: "gpu-local",
    candidates: ["wrong", "secret123"],
  });
  assert.equal(started.error, undefined);
  const jobId = String(started.result?.structuredContent?.job_id);
  let finalStatus = "";
  let password: unknown;
  for (let index = 0; index < 100; index += 1) {
    const polled = await callToolInProcess(server, 2, "get_job", { job_id: jobId });
    finalStatus = String(polled.result?.structuredContent?.status ?? "");
    password = polled.result?.structuredContent?.password;
    if (finalStatus === "found") break;
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  assert.equal(finalStatus, "found");
  assert.equal(password, "secret123");
});

test("MCP crack with engine gpu-local requires max_attempts for an unbounded mask attack", async () => {
  const server = createMcpServer({
    detectHashcat: async () => ({ available: true, version: "hashcat 7.0.0", devices: [], gpuAvailable: true }),
    runHashcatJob: () => { throw new Error("runHashcatJob 不应被调用。"); },
  });
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    engine: "gpu-local",
    attack_mode: "mask",
    mask: "?a?a?a?a?a?a?a?a",
  });
  assert.equal(Boolean(started.error), true);
  assert.match(started.error!.message, /max_attempts/);
});

test("MCP crack with engine gpu-remote proxies start/poll/cancel to the configured remote worker", async () => {
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];
  const fetchFn = (async (url: string | URL, init?: RequestInit) => {
    const u = new URL(String(url));
    const method = init?.method ?? "GET";
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    requests.push({ method, path: u.pathname, body });
    assert.equal((init?.headers as Record<string, string>)?.Authorization, "Bearer tok");
    if (method === "POST" && u.pathname === "/api/jobs") {
      return new Response(JSON.stringify({ jobId: "r1", status: "running" }), { status: 201 });
    }
    if (method === "GET" && u.pathname === "/api/jobs/r1") {
      return new Response(JSON.stringify({
        jobId: "r1",
        status: "found",
        progress: { tried: 2, total: 2 },
        result: { status: "found", password: "secret123", tried: 2, total: 2, elapsedMs: 10, avgSpeed: 10 },
      }), { status: 200 });
    }
    if (method === "POST" && u.pathname === "/api/jobs/r1/cancel") {
      return new Response(JSON.stringify({ ok: true, status: "cancelled" }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: "unexpected request" }), { status: 404 });
  }) as unknown as typeof fetch;

  const server = createMcpServer({ remoteEndpoint: "http://127.0.0.1:8787/", remoteToken: "tok", fetchFn });
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    engine: "gpu-remote",
    candidates: ["wrong", "secret123"],
  });
  assert.equal(started.error, undefined);
  assert.equal((requests[0].body as Record<string, unknown>).limit, 2);
  const jobId = String(started.result?.structuredContent?.job_id);

  const polled = await callToolInProcess(server, 2, "get_job", { job_id: jobId });
  assert.equal(polled.error, undefined);
  assert.equal(polled.result?.structuredContent?.status, "found");
  assert.equal(polled.result?.structuredContent?.password, "secret123");
});

test("MCP crack with engine gpu-remote without a configured endpoint fails fast", async () => {
  const server = createMcpServer();
  const started = await callToolInProcess(server, 1, "crack", {
    file_path: "tests/fixtures/mhe-off-copy.7z",
    engine: "gpu-remote",
    candidates: ["wrong", "secret123"],
  });
  assert.equal(Boolean(started.error), true);
  assert.match(started.error!.message, /NAIWAHASHKEY_MCP_REMOTE_ENDPOINT/);
});

test("MCP gpu-remote rejects plaintext http:// non-loopback endpoints", async () => {
  let called = false;
  const server = createMcpServer({
    remoteEndpoint: "http://192.168.1.50:8787",
    remoteToken: "secret-token",
    fetchFn: (async () => {
      called = true;
      return new Response("{}");
    }) as unknown as typeof fetch,
  });
  const detected = await callToolInProcess(server, 1, "detect_engine", { engine: "gpu-remote" });
  assert.equal(detected.error, undefined);
  const remote = detected.result?.structuredContent?.["gpu-remote"] as Record<string, unknown>;
  assert.equal(remote.available, false);
  assert.match(String(remote.errorMessage), /https:\/\//);
  assert.equal(called, false);
});

test("isDirectCliExecution resolves symlinks so npx bin launchers start the stdio server", () => {
  const dir = mkdtempSync(join(tmpdir(), "naiwahashkey-mcp-bin-"));
  try {
    const target = join(dir, "naiwahashkey-mcp.mjs");
    const link = join(dir, "naiwahashkey-mcp");
    writeFileSync(target, "// stub\n");
    symlinkSync(target, link);
    assert.equal(isDirectCliExecution(pathToFileURL(target).href, target), true);
    assert.equal(isDirectCliExecution(pathToFileURL(target).href, link), true);
    assert.equal(isDirectCliExecution(pathToFileURL(target).href, join(dir, "other.mjs")), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
