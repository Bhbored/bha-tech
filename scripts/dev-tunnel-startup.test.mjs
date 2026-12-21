import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, get } from "node:http";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { stopChild, until } from "./dev-tunnel-utils.mjs";

test("runner initializes Vite on the same port passed to cloudflared", async () => {
  const reservation = createServer().listen(0, "127.0.0.1");
  await once(reservation, "listening");
  const { port } = reservation.address();
  await new Promise((resolve) => reservation.close(resolve));

  const bin = await mkdtemp(join(tmpdir(), "bha-tunnel-test-"));
  const host = "startup-preview.trycloudflare.com";
  let child;
  try {
    // Keep the fake connector alive until the runner shuts it down.
    await writeFile(join(bin, "cloudflared"),
      `#!/bin/sh\n[ "$4" = "http://127.0.0.1:${port}" ] || exit 2\nprintf '%s\\n' 'https://${host}'\nexec sleep 60\n`,
      { mode: 0o700 });
    child = spawn(process.execPath, [fileURLToPath(new URL("./dev-tunnel.mjs", import.meta.url))], {
      env: { ...process.env, PATH: bin + delimiter + process.env.PATH, BHA_TUNNEL_PORT: String(port) },
    });
    let output = "";
    const ready = new Promise((resolve, reject) => {
      const read = (chunk) => {
        output += chunk;
        if (output.includes(`Quick Tunnel preview: https://${host}`)) resolve();
      };
      child.stdout.on("data", read);
      child.stderr.on("data", read);
      child.once("error", reject);
      child.once("close", () => reject(new Error(output)));
    });
    await until(ready, new AbortController().signal, 10_000, "Runner startup timed out.");
    const request = (hostname) => new Promise((resolve, reject) => {
      get({ hostname: "127.0.0.1", port, headers: { host: hostname } }, (response) => {
        response.resume();
        resolve(response.statusCode);
      }).on("error", reject);
    });
    assert.equal(await request(host), 200);
    assert.equal(await request("other.trycloudflare.com"), 403);
  } finally {
    if (child) await stopChild(child, 4000);
    await rm(bin, { recursive: true });
  }
});
