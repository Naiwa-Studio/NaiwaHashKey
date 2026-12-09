import assert from "node:assert/strict";
import test from "node:test";
import {
  checkForUpdates,
  compareSemver,
  GITHUB_RELEASES_URL,
  parseSemver,
} from "../src/core/updateCheck.ts";

test("parseSemver and compareSemver handle v-prefixed and prerelease versions", () => {
  assert.deepEqual(parseSemver("v0.3.0"), { major: 0, minor: 3, patch: 0, prerelease: null });
  assert.deepEqual(parseSemver("1.2.3-beta.1"), { major: 1, minor: 2, patch: 3, prerelease: "beta.1" });
  assert.equal(parseSemver("not-a-version"), null);
  assert.equal(parseSemver("1.2.3-alpha..1"), null);
  assert.equal(parseSemver("1.2.3-alpha."), null);
  assert.equal(parseSemver("1.2.3-01"), null);

  assert.equal(compareSemver("0.4.0", "0.3.0"), 1);
  assert.equal(compareSemver("v0.3.1", "0.3.0"), 1);
  assert.equal(compareSemver("0.3.0", "0.3.0"), 0);
  assert.equal(compareSemver("0.2.9", "0.3.0"), -1);
  assert.equal(compareSemver("0.3.0", "0.3.0-rc.1"), 1);
  assert.equal(compareSemver("0.3.0-alpha.10", "0.3.0-alpha.2"), 1);
  assert.equal(compareSemver("0.3.0-alpha.1", "0.3.0-alpha.beta"), -1);
  assert.equal(compareSemver("0.3.0-alpha.1", "0.3.0-alpha"), 1);
});

test("checkForUpdates detects a newer GitHub Release and sanitizes release URLs", async () => {
  const fetchNewer = (async () =>
    new Response(
      JSON.stringify({
        tag_name: "v0.4.0",
        name: "NaiwaHashKey v0.4.0",
        html_url: "https://github.com/Naiwa-Studio/NaiwaHashKey/releases/tag/v0.4.0",
        published_at: "2026-12-10T00:00:00Z",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )) as unknown as typeof fetch;

  const result = await checkForUpdates({ currentVersion: "0.3.0", fetchFn: fetchNewer });
  assert.equal(result.status, "update-available");
  if (result.status === "update-available") {
    assert.equal(result.latestVersion, "0.4.0");
    assert.equal(result.releaseUrl, "https://github.com/Naiwa-Studio/NaiwaHashKey/releases/tag/v0.4.0");
  }

  // Non-repo or non-HTTPS URLs must be replaced with the official GitHub releases URL.
  const fetchSpoofed = (async () =>
    new Response(
      JSON.stringify({
        tag_name: "v0.5.0",
        html_url: "https://evil.example.com/download.exe",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )) as unknown as typeof fetch;

  const sanitized = await checkForUpdates({ currentVersion: "0.3.0", fetchFn: fetchSpoofed });
  assert.equal(sanitized.status, "update-available");
  if (sanitized.status === "update-available") {
    assert.equal(sanitized.releaseUrl, GITHUB_RELEASES_URL);
  }
});

test("checkForUpdates handles up-to-date, HTTP 404 (no releases yet), and offline errors cleanly", async () => {
  const fetchSame = (async () =>
    new Response(JSON.stringify({ tag_name: "v0.3.0" }), { status: 200 })) as unknown as typeof fetch;
  const same = await checkForUpdates({ currentVersion: "0.3.0", fetchFn: fetchSame });
  assert.equal(same.status, "up-to-date");

  const fetch404 = (async () => new Response("Not Found", { status: 404 })) as unknown as typeof fetch;
  const noRelease = await checkForUpdates({ currentVersion: "0.3.0", fetchFn: fetch404 });
  assert.equal(noRelease.status, "up-to-date");

  const fetchOffline = (async () => {
    throw new TypeError("fetch failed");
  }) as unknown as typeof fetch;
  const offline = await checkForUpdates({ currentVersion: "0.3.0", fetchFn: fetchOffline });
  assert.equal(offline.status, "error");
});
