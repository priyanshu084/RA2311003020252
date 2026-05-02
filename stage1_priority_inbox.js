/**
 * Stage 1 — Priority Inbox (Standalone Node.js Script)
 * ─────────────────────────────────────────────────────────────
 * Fetches notifications from the Affordmed API and outputs
 * the top 10 by priority score.
 *
 * Priority Score = TYPE_WEIGHT × 1000 + Recency (0–999)
 * Weights: Placement=3, Result=2, Event=1
 *
 * Run:  node stage1_priority_inbox.js
 * ─────────────────────────────────────────────────────────────
 */

// ── Logging Middleware ────────────────────────────────────────
const LOG_API_URL = "http://20.207.122.201/evaluation-service/logs";
let BEARER_TOKEN = process.env.BEARER_TOKEN ?? "";

function formatLine(level, stack, pkg, message) {
  return `[${new Date().toISOString()}] [${level.toUpperCase()}] [${stack}/${pkg}] ${message}`;
}

async function Log(stack, level, pkg, message) {
  const line = formatLine(level, stack, pkg, message);
  level === "error" || level === "fatal"
    ? console.error(line)
    : level === "warn" ? console.warn(line) : console.log(line);

  if (!BEARER_TOKEN) return;
  try {
    await fetch(LOG_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${BEARER_TOKEN}` },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });
  } catch { /* silent - don't block execution */ }
}

// ── Config ────────────────────────────────────────────────────
const NOTIFICATIONS_API = "http://20.207.122.201/evaluation-service/notifications";
const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

// ── Fetch ─────────────────────────────────────────────────────
async function fetchNotifications() {
  await Log("backend", "info", "service", `Fetching notifications | url=${NOTIFICATIONS_API}`);
  const headers = BEARER_TOKEN ? { Authorization: `Bearer ${BEARER_TOKEN}` } : {};
  const res = await fetch(NOTIFICATIONS_API, { headers });
  if (!res.ok) {
    await Log("backend", "error", "service", `Notifications API error | status=${res.status}`);
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const count = data.notifications?.length ?? 0;
  await Log("backend", "info", "service", `Notifications fetched | count=${count}`);
  return data.notifications ?? [];
}

// ── Priority Algorithm ────────────────────────────────────────
async function getPriorityNotifications(notifications, n = 10) {
  await Log("backend", "info", "utils", `Computing priority inbox | total=${notifications.length} n=${n}`);

  if (!notifications.length) {
    await Log("backend", "warn", "utils", "Empty notifications array — nothing to rank");
    return [];
  }

  const byRecency = [...notifications].sort(
    (a, b) => new Date(b.Timestamp) - new Date(a.Timestamp)
  );
  const total = byRecency.length;

  const scored = byRecency.map((notif, idx) => {
    const typeWeight   = TYPE_WEIGHT[notif.Type] ?? 0;
    const recencyScore = Math.round(((total - 1 - idx) / Math.max(total - 1, 1)) * 999);
    const finalScore   = typeWeight * 1000 + recencyScore;
    return { notif, score: finalScore };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, n);
  await Log("backend", "info", "utils", `Priority inbox ready | showing=${top.length}`);
  return top;
}

// ── Main ──────────────────────────────────────────────────────
async function main() {
  await Log("backend", "info", "service", "=== Stage 1: Priority Inbox started ===");

  let notifications;
  try {
    notifications = await fetchNotifications();
  } catch (err) {
    await Log("backend", "fatal", "service", `Could not fetch notifications | ${String(err)}`);
    process.exit(1);
  }

  const prioritized = await getPriorityNotifications(notifications, 10);

  console.log("\n" + "═".repeat(62));
  console.log("  🏆  TOP 10 PRIORITY NOTIFICATIONS");
  console.log("═".repeat(62));
  prioritized.forEach(({ notif, score }, idx) => {
    console.log(`\n  [${String(idx + 1).padStart(2, "0")}]  Score: ${score}`);
    console.log(`        ID       : ${notif.ID}`);
    console.log(`        Type     : ${notif.Type}`);
    console.log(`        Message  : ${notif.Message}`);
    console.log(`        Timestamp: ${notif.Timestamp}`);
  });
  console.log("\n" + "═".repeat(62));

  await Log("backend", "info", "service", "=== Stage 1: Priority Inbox complete ===");
}

main();
