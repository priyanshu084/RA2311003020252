/**
 * lib/notifications.ts
 * API client + Priority Inbox algorithm for campus notifications.
 */

import { logger } from "@/logging_middleware";
import { BEARER_TOKEN, getMissingTokenMessage, hasValidBearerToken } from "./auth";

export type NotificationType = "Placement" | "Result" | "Event";

export interface Notification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  source?: "api" | "demo";
}

export class NotificationApiError extends Error {
  code: "missing_token" | "unauthorized" | "request_failed";

  constructor(code: NotificationApiError["code"], message: string) {
    super(message);
    this.name = "NotificationApiError";
    this.code = code;
  }
}

export const TYPE_WEIGHT: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const API_BASE = "http://20.207.122.201/evaluation-service/notifications";

const DEMO_NOTIFICATIONS: Notification[] = [
  { ID: "demo-001", Type: "Placement", Message: "Microsoft shortlisted candidates for the software engineer interview round.", Timestamp: "2026-05-02T05:55:00.000Z" },
  { ID: "demo-002", Type: "Result", Message: "End semester result for sixth semester has been published on the student portal.", Timestamp: "2026-05-02T04:40:00.000Z" },
  { ID: "demo-003", Type: "Event", Message: "AI club is hosting a hands-on workshop on building production chatbots this evening.", Timestamp: "2026-05-02T03:15:00.000Z" },
  { ID: "demo-004", Type: "Placement", Message: "Amazon opened registrations for the applied scientist campus drive.", Timestamp: "2026-05-01T15:20:00.000Z" },
  { ID: "demo-005", Type: "Event", Message: "Hackathon finals venue changed to the innovation lab auditorium.", Timestamp: "2026-05-01T13:10:00.000Z" },
  { ID: "demo-006", Type: "Result", Message: "Internal assessment marks for database systems are available now.", Timestamp: "2026-05-01T10:05:00.000Z" },
  { ID: "demo-007", Type: "Placement", Message: "Goldman Sachs pre-placement talk starts at 4 PM in seminar hall 2.", Timestamp: "2026-05-01T08:30:00.000Z" },
  { ID: "demo-008", Type: "Event", Message: "Registrations reopened for the product design sprint until midnight.", Timestamp: "2026-04-30T17:45:00.000Z" },
  { ID: "demo-009", Type: "Result", Message: "Revaluation window for operating systems closes tomorrow at 5 PM.", Timestamp: "2026-04-30T12:25:00.000Z" },
  { ID: "demo-010", Type: "Placement", Message: "Adobe online assessment links have been emailed to eligible students.", Timestamp: "2026-04-30T09:00:00.000Z" },
  { ID: "demo-011", Type: "Event", Message: "Startup incubation office announced mentor slots for founder office hours.", Timestamp: "2026-04-29T16:50:00.000Z" },
  { ID: "demo-012", Type: "Placement", Message: "Visa resumed applications for full-time analyst roles for 2026 graduates.", Timestamp: "2026-04-29T11:40:00.000Z" },
];

export interface FetchParams {
  limit?: number;
  page?: number;
  notification_type?: NotificationType | "";
}

function getDemoNotifications(params: FetchParams = {}): NotificationsResponse {
  const filtered = params.notification_type
    ? DEMO_NOTIFICATIONS.filter((notification) => notification.Type === params.notification_type)
    : DEMO_NOTIFICATIONS;

  const page = params.page ?? 1;
  const limit = params.limit ?? filtered.length;
  const start = (page - 1) * limit;
  const notifications = filtered.slice(start, start + limit);

  return {
    notifications,
    source: "demo",
  };
}

async function fetchApiNotifications(params: FetchParams = {}): Promise<NotificationsResponse> {
  const query = new URLSearchParams();
  if (params.limit) query.set("limit", String(params.limit));
  if (params.page) query.set("page", String(params.page));
  if (params.notification_type) query.set("notification_type", params.notification_type);

  const url = query.toString() ? `${API_BASE}?${query}` : API_BASE;
  logger.info("api", `Fetching notifications | url=${url}`);

  const res = await fetch(url, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${BEARER_TOKEN}` },
  });

  if (res.status === 401) {
    throw new NotificationApiError("unauthorized", "The bearer token in .env.local is invalid or expired.");
  }

  if (!res.ok) {
    throw new NotificationApiError("request_failed", `Notifications API error: ${res.status}`);
  }

  const data: NotificationsResponse = await res.json();
  return { ...data, source: "api" };
}

export async function fetchNotifications(
  params: FetchParams = {},
): Promise<NotificationsResponse> {
  if (!hasValidBearerToken()) {
    logger.info("api", getMissingTokenMessage());
    return getDemoNotifications(params);
  }

  try {
    const data = await fetchApiNotifications(params);
    logger.info("api", `Notifications fetched | count=${data.notifications?.length ?? 0}`);
    return data;
  } catch (err) {
    if (err instanceof NotificationApiError) {
      logger.warn("api", `${err.message} Falling back to demo data.`);
      return getDemoNotifications(params);
    }

    logger.warn("api", `Unable to reach notifications API. Falling back to demo data. ${String(err)}`);
    return getDemoNotifications(params);
  }
}

export function getPriorityNotifications(
  notifications: Notification[],
  n: number = 10,
): Notification[] {
  logger.info("utils", `Computing priority inbox | total=${notifications.length} n=${n}`);

  if (!notifications.length) {
    return [];
  }

  const byRecency = [...notifications].sort(
    (a, b) => new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime(),
  );
  const total = byRecency.length;

  const scored = byRecency.map((notification, index) => {
    const typeWeight = TYPE_WEIGHT[notification.Type] ?? 0;
    const recencyScore = Math.round(((total - 1 - index) / Math.max(total - 1, 1)) * 999);
    return { notification, score: typeWeight * 1000 + recencyScore };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n).map((entry) => entry.notification);
}
