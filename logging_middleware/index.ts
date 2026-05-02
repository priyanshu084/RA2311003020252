/**
 * Logging Middleware
 * ─────────────────────────────────────────────────────────────
 * Reusable logging package for both frontend and backend apps.
 * Posts every log entry to the Affordmed test server log API.
 *
 * Usage:
 *   import { Log } from "@/logging_middleware";
 *   Log("frontend", "info", "page", "All notifications page loaded");
 * ─────────────────────────────────────────────────────────────
 */

export type Stack = "frontend" | "backend";

export type Level = "debug" | "info" | "warn" | "error" | "fatal";

export type Package =
  // Frontend only
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style"
  // Backend only
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "repository"
  | "route"
  | "service"
  // Both
  | "auth"
  | "config"
  | "middleware"
  | "utils";

const LOG_API_URL = "http://20.207.122.201/evaluation-service/logs";

// ── Token Store ───────────────────────────────────────────────
// Set this once after calling the /auth API.
// In the frontend, call initLogger(token) in your app entry point.
let _bearerToken: string | null = null;

export function initLogger(token: string): void {
  _bearerToken = token;
  // local console confirm only - not a log call
  console.info("[LoggingMiddleware] Logger initialised.");
}

// ── Core Log Function ─────────────────────────────────────────
/**
 * Log(stack, level, pkg, message)
 * Posts to the test server log API AND prints locally (fallback).
 */
export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<void> {
  const payload = { stack, level, package: pkg, message };

  // Always print locally for developer visibility
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level.toUpperCase()}] [${stack}/${pkg}] ${message}`;
  switch (level) {
    case "fatal":
    case "error":
      console.error(line);
      break;
    case "warn":
      console.warn(line);
      break;
    default:
      console.log(line);
  }

  // Post to test server if token is available
  if (!_bearerToken) {
    // Token not yet set — skip remote logging silently
    return;
  }

  try {
    const res = await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${_bearerToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      // Don't recursively call Log here — just warn locally
      console.warn(`[LoggingMiddleware] Remote log failed: HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn("[LoggingMiddleware] Remote log network error:", err);
  }
}

// ── Convenience Wrappers ──────────────────────────────────────
export const logger = {
  debug: (stack: Stack, pkg: Package, msg: string) => Log(stack, "debug", pkg, msg),
  info:  (stack: Stack, pkg: Package, msg: string) => Log(stack, "info",  pkg, msg),
  warn:  (stack: Stack, pkg: Package, msg: string) => Log(stack, "warn",  pkg, msg),
  error: (stack: Stack, pkg: Package, msg: string) => Log(stack, "error", pkg, msg),
  fatal: (stack: Stack, pkg: Package, msg: string) => Log(stack, "fatal", pkg, msg),
};
