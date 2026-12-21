import { setTimeout as delay } from "node:timers/promises";

const quickTunnelUrlPattern = /https:\/\/([a-z0-9]+(?:-[a-z0-9]+)*\.trycloudflare\.com)(?=$|[\s/|])/i;

export function findQuickTunnelUrl(output) {
  const match = quickTunnelUrlPattern.exec(output);
  return match ? `https://${match[1].toLowerCase()}` : undefined;
}

export function createTunnelViteEnvironment(hostname, environment) {
  return {
    ...environment,
    BHA_QUICK_TUNNEL: "1",
    __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS: hostname,
  };
}

function waitForExit(child) {
  if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
  return new Promise((resolve) => child.once("exit", resolve));
}

export async function stopChild(child, timeoutMs = 1500) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;

  const exited = waitForExit(child);
  child.kill("SIGTERM");
  await Promise.race([exited, delay(timeoutMs)]);

  if (child.exitCode === null && child.signalCode === null) {
    const killed = waitForExit(child);
    child.kill("SIGKILL");
    await killed;
  }
}

export function until(work, abortSignal, timeout, message) {
  let timer;
  let abort;
  const cancelled = new Promise((_, reject) => {
    abort = () => reject(abortSignal.reason);
    if (abortSignal.aborted) abort();
    else abortSignal.addEventListener("abort", abort, { once: true });
    if (timeout) timer = setTimeout(() => reject(new Error(message)), timeout);
  });
  return Promise.race([work, cancelled]).finally(() => {
    clearTimeout(timer);
    abortSignal.removeEventListener("abort", abort);
  });
}

export function resolveTunnelPort(override, defaultPort) {
  const port = Number(override ?? defaultPort);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("BHA_TUNNEL_PORT must be an integer between 1 and 65535.");
  }
  return port;
}
