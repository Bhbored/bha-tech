import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { createTunnelViteEnvironment, findQuickTunnelUrl, resolveTunnelPort, stopChild, until } from "./dev-tunnel-utils.mjs";


const root = fileURLToPath(new URL("../bha-app/", import.meta.url));
const controller = new AbortController();
const { signal } = controller;
let tunnel;
let vite;
let middleware;
let tunnelFailure;

function request(req, res) {
  if (middleware) middleware(req, res);
  else res.writeHead(503).end("Preview is starting or stopping.");
}

const origin = createServer(request);

function listen(server, options) {
  const ready = once(server, "listening");
  server.listen(options);
  return ready;
}

function close(server) {
  return new Promise((resolve) => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
}

async function startVite(hostname, port) {
  let createVite;
  try {
    ({ createServer: createVite } = await import("vite"));
  } catch (error) {
    throw new Error("Unable to load Vite. Run npm ci and retry.", { cause: error });
  }
  signal.throwIfAborted();
  Object.assign(process.env, createTunnelViteEnvironment(hostname, {}));
  const server = await createVite({
    root,
    server: {
      port,
      middlewareMode: true,
      ws: { server: origin },
    },
  });
  if (signal.aborted) {
    await server.close();
    signal.throwIfAborted();
  }
  vite = server;
  middleware = vite.middlewares;
}

async function main() {
  const port = resolveTunnelPort(process.env.BHA_TUNNEL_PORT, 5174);
  try {
    await listen(origin, { port, host: "127.0.0.1" });
  } catch (error) {
    if (error.code === "EADDRINUSE") {
      throw new Error(`Port ${port} is occupied. Choose a free BHA_TUNNEL_PORT and retry.`);
    }
    throw error;
  }
  signal.throwIfAborted();
  tunnel = spawn("cloudflared", ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${port}`], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  tunnel.once("error", (error) => {
    tunnelFailure = error.code === "ENOENT"
      ? new Error("Install cloudflared and make sure it is available on PATH.")
      : error;
    controller.abort(tunnelFailure);
  });
  tunnel.once("exit", (code, exitSignal) => {
    tunnelFailure = new Error(`cloudflared exited unexpectedly (${exitSignal ?? code}). Check its output above.`);
    controller.abort(tunnelFailure);
  });
  tunnel.stdout.pipe(process.stdout, { end: false });
  tunnel.stderr.pipe(process.stderr, { end: false });

  const url = await findTunnelUrl(tunnel, signal);
  await until(startVite(new URL(url).hostname, port), signal, 15_000, "Vite startup timed out.");
  signal.throwIfAborted();
  console.log(`\nQuick Tunnel preview: ${url}\nPress Ctrl+C to stop the preview.\n`);
  await until(new Promise(() => {}), signal);
}

function findTunnelUrl(child, abortSignal) {
  const listeners = [];
  const url = new Promise((resolve) => {
    for (const stream of [child.stdout, child.stderr]) {
      let pending = "";
      const read = (chunk) => {
        const lines = (pending + chunk.toString()).split("\n");
        pending = lines.pop().slice(-16_384);
        for (const line of lines) {
          const found = findQuickTunnelUrl(line);
          if (found) resolve(found);
        }
      };
      stream.on("data", read);
      listeners.push(() => stream.off("data", read));
    }
  });
  return until(url, abortSignal, 30_000, "cloudflared did not print a URL within 30 seconds. Check its connectivity.")
    .finally(() => listeners.forEach((remove) => remove()));
}

let interrupted = false;
for (const [event, code] of [["SIGINT", 130], ["SIGTERM", 143]]) {
  process.on(event, () => {
    interrupted = true;
    process.exitCode = code;
    controller.abort();
  });
}

try {
  await main();
} catch (error) {
  if (!interrupted) {
    console.error(tunnelFailure?.message ?? error.message);
    process.exitCode = 1;
  }
} finally {
  controller.abort();
  middleware = undefined;
  if (tunnel) await stopChild(tunnel);
  await vite?.close();
  await close(origin);
}
