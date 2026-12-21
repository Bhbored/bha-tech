import type { ChildProcess } from "node:child_process";

export function findQuickTunnelUrl(output: string): string | undefined;
export function createTunnelViteEnvironment(
  hostname: string,
  environment: NodeJS.ProcessEnv,
): NodeJS.ProcessEnv;
export function stopChild(child: ChildProcess, timeoutMs?: number): Promise<void>;

export function until<T>(work: Promise<T>, signal: AbortSignal, timeout?: number, message?: string): Promise<T>;

export function resolveTunnelPort(override: string | undefined, defaultPort: number): number;
