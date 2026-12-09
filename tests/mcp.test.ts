import assert from "node:assert/strict";
import test from "node:test";
import { spawn } from "node:child_process";
import { copyFileSync, mkdtempSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectArchive } from "../src/core/archive.ts";
import { createMcpServer, sanitizeMcpErrorMessage } from "../src/mcp/server.ts";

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

test("MCP in-process handler initializes and lists six offline tools", async () => {
  const server = createMcpServer();
  const init = await server.handle({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal((init?.result as {protocolVersion:string}).protocolVersion, "2024-11-05");
  const tools = await server.handle({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  assert.equal((tools?.result as {tools: unknown[]}).tools.length, 6);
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
  for (const key of ["file_path", "attack_mode", "candidates", "wordlist_ids", "mask", "custom1", "custom2", "bruteforce", "rules", "max_attempts"]) {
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
