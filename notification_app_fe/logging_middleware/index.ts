/**
 * Local logging middleware copy used by the Next.js app.
 * It keeps browser logging lightweight and skips noisy remote failures.
 */

export type Stack = "frontend" | "backend";
export type Level = "debug" | "info" | "warn" | "error" | "fatal";
export type Package =
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style"
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "repository"
  | "route"
  | "service"
  | "auth"
  | "config"
  | "middleware"
  | "utils";

const LOG_API_URL = "http://20.207.122.201/evaluation-service/logs";

let bearerToken: string | null = null;

export function initLogger(token: string): void {
  bearerToken = token;
}

function printLocal(level: Level, line: string) {
  if (level === "debug") {
    return;
  }

  if (level === "fatal" || level === "error") {
    console.log(line);
    return;
  }

  if (level === "warn") {
    console.log(line);
    return;
  }

  console.log(line);
}

export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string,
): Promise<void> {
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level.toUpperCase()}] [${stack}/${pkg}] ${message}`;
  printLocal(level, line);

  if (!bearerToken) {
    return;
  }

  try {
    await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });
  } catch {
    // Skip remote logging failures in the browser to avoid noisy dev overlays.
  }
}

export const logger = {
  debug: (pkg: Package, msg: string) => Log("frontend", "debug", pkg, msg),
  info: (pkg: Package, msg: string) => Log("frontend", "info", pkg, msg),
  warn: (pkg: Package, msg: string) => Log("frontend", "warn", pkg, msg),
  error: (pkg: Package, msg: string) => Log("frontend", "error", pkg, msg),
  fatal: (pkg: Package, msg: string) => Log("frontend", "fatal", pkg, msg),
};
