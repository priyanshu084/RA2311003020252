/**
 * lib/auth.ts
 * Manages the bearer token lifecycle for the evaluation API.
 */

const PLACEHOLDER_TOKEN = "paste_your_bearer_token_here";

export const BEARER_TOKEN = (process.env.NEXT_PUBLIC_BEARER_TOKEN ?? "").trim();

export function hasValidBearerToken(): boolean {
  return Boolean(BEARER_TOKEN && BEARER_TOKEN !== PLACEHOLDER_TOKEN);
}

export function getMissingTokenMessage(): string {
  return "Running in demo mode until a real NEXT_PUBLIC_BEARER_TOKEN is configured.";
}
