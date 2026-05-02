# Stage 1 — Notification System Design

## Problem Statement

The campus notification platform had a critical UX problem: users were losing track of important notifications (Placements, Results) due to high notification volume and a flat chronological feed.

---

## Solution: Priority Inbox

### Approach

A **weighted scoring algorithm** that combines type importance with recency to surface the most relevant unread notifications at the top.

### Scoring Formula

```
Score = TYPE_WEIGHT × 1000 + RECENCY_SCORE (0–999)
```

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

**Recency Score** is computed by ranking all notifications newest → oldest, assigning linear scores from 999 (newest) → 0 (oldest). This ensures that a very recent Event can still rank above a stale Placement.

**Why multiply type weight by 1000?** It guarantees that type always takes precedence when timestamps are close. A Placement always beats a same-time Result. But recency (0–999) provides meaningful differentiation within the same type.

---

## Implementation

### Stage 1 (Node.js standalone — `stage1-priority-inbox.js`)

- Fetches all notifications from the API
- Assigns type weights and recency scores
- Sorts by combined score descending
- Outputs top 10 to the console
- Full logging middleware throughout

### Stage 2 (Next.js frontend)

- **All Notifications page (`/`)**: Paginated feed with filter by type, new/viewed distinction via `sessionStorage`
- **Priority Inbox page (`/priority`)**: Configurable top-N (5/10/15/20) slider, filter by notification type, ranked display with medal badges

---

## Maintainability — Top 10 with Continuous Incoming Notifications

**Challenge:** New notifications arrive constantly. How do we keep the top 10 fresh without degrading?

**Strategy:**
1. **Sliding window fetch:** Always request the latest batch (e.g., last 100) before recomputing priority.
2. **Score recomputation on refresh:** Recency scores are always relative to the current batch. A notification from 5 minutes ago scores higher than one from yesterday even if both are "Result" type.
3. **No stale caching:** The app uses `cache: "no-store"` to always hit the API fresh.
4. **Future scale:** In a production system, the scoring could be done server-side with a background job that maintains a sorted set (e.g., Redis ZADD). The client would simply `GET /priority?limit=10`.

---

## Logging Middleware

All API calls, score computations, page navigations, and filter changes are routed through the `logger` utility (`lib/logger.ts`). Logs include:
- Timestamp (ISO 8601)
- Level (INFO / WARN / ERROR / DEBUG)
- Context (function/component name)
- Message
- Structured data payload

No `console.log` / `console.error` calls are made directly anywhere in the application.
