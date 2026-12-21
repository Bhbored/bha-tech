import { getEventListeners, once } from "node:events";
import { spawn } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  createTunnelViteEnvironment,
  findQuickTunnelUrl,
  resolveTunnelPort,
  stopChild,
  until,
} from "../../../scripts/dev-tunnel-utils.mjs";

describe("Quick Tunnel helpers", () => {
  it("uses the configured default and validates port overrides", () => {
    expect(resolveTunnelPort(undefined, 5174)).toBe(5174);
    expect(resolveTunnelPort("5175", 5174)).toBe(5175);
    expect(() => resolveTunnelPort("65536", 5174)).toThrow("BHA_TUNNEL_PORT must be an integer");
  });

  it("accepts only a complete HTTPS trycloudflare hostname", () => {
    expect(findQuickTunnelUrl("INF Visit https://quick-preview.trycloudflare.com now"))
      .toBe("https://quick-preview.trycloudflare.com");
    expect(findQuickTunnelUrl("https://quick-preview.trycloudflare.com.attacker.test"))
      .toBeUndefined();
    expect(findQuickTunnelUrl("http://quick-preview.trycloudflare.com"))
      .toBeUndefined();
    expect(findQuickTunnelUrl("https://trycloudflare.com"))
      .toBeUndefined();
  });

  it("sets the exact host and tunnel-only proxy switch", () => {
    const environment = createTunnelViteEnvironment("quick-preview.trycloudflare.com", {
      PATH: "/bin",
    });
    expect(environment.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS)
      .toBe("quick-preview.trycloudflare.com");
    expect(environment.BHA_QUICK_TUNNEL).toBe("1");
    expect(environment.PATH).toBe("/bin");
  });

  it("terminates only the child process it manages", async () => {
    const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]);
    await new Promise<void>((resolve) => child.once("spawn", resolve));
    await stopChild(child, 500);
    expect(child.exitCode !== null || child.signalCode !== null).toBe(true);
  });

  it("returns promptly when the executable fails to spawn", async () => {
    const child = spawn(process.execPath + "-missing");
    await once(child, "error");
    expect(child.pid).toBeUndefined();
    await stopChild(child);
    expect(child.listenerCount("exit")).toBe(0);
  });

  it("removes the startup abort listener on timeout", async () => {
    const { signal } = new AbortController();
    await expect(until(new Promise(() => {}), signal, 10, "startup timed out"))
      .rejects.toThrow("startup timed out");
    expect(getEventListeners(signal, "abort")).toHaveLength(0);
  });

  it("rejects an interrupted startup and removes its abort listener", async () => {
    const controller = new AbortController();
    const work = new Promise(() => {});
    const waiting = until(work, controller.signal, 1000);
    controller.abort();
    await expect(waiting).rejects.toHaveProperty("name", "AbortError");
    await expect(until(work, controller.signal)).rejects.toHaveProperty("name", "AbortError");
    expect(getEventListeners(controller.signal, "abort")).toHaveLength(0);
  });
});
