"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { fetchNotifications, Notification, NotificationType } from "@/lib/notifications";
import NotificationCard from "./NotificationCard";
import { logger } from "@/logging_middleware";

const PAGE_SIZE = 10;
const TYPES: (NotificationType | "")[] = ["", "Placement", "Result", "Event"];

function getViewedIds(): Set<string> {
  if (typeof window === "undefined") {
    return new Set();
  }

  try {
    const raw = sessionStorage.getItem("viewedIds");
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function markViewed(ids: string[]) {
  if (typeof window === "undefined") {
    return;
  }

  const existing = getViewedIds();
  ids.forEach((id) => existing.add(id));
  sessionStorage.setItem("viewedIds", JSON.stringify([...existing]));
}

export default function AllNotificationsClient() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<NotificationType | "">("");
  const [page, setPage] = useState(1);
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => getViewedIds());
  const viewedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    logger.info("page", `All Notifications page load | page=${page} filter=${filterType || "all"}`);

    try {
      const data = await fetchNotifications({
        limit: PAGE_SIZE,
        page,
        notification_type: filterType || undefined,
      });

      const items = data.notifications ?? [];
      setNotifications(items);

      if (viewedTimerRef.current) {
        clearTimeout(viewedTimerRef.current);
      }

      viewedTimerRef.current = setTimeout(() => {
        markViewed(items.map((notification) => notification.ID));
        setViewedIds(getViewedIds());
      }, 1200);

      logger.info("state", `Notifications state updated | count=${items.length}`);
    } catch (err) {
      setError("Failed to load notifications.");
      logger.error("page", `All Notifications load failed | ${String(err)}`);
    } finally {
      setLoading(false);
    }
  }, [filterType, page]);

  useEffect(() => {
    logger.info("page", "All Notifications page mounted");
    queueMicrotask(() => {
      void load();
    });

    return () => {
      if (viewedTimerRef.current) {
        clearTimeout(viewedTimerRef.current);
      }
    };
  }, [load]);

  const handleFilterChange = (value: string) => {
    logger.info("state", `Notification type filter changed | type=${value || "all"}`);
    setFilterType(value as NotificationType | "");
    setPage(1);
  };

  const newCount = notifications.filter((notification) => !viewedIds.has(notification.ID)).length;
  const placementCount = notifications.filter((notification) => notification.Type === "Placement").length;
  const resultCount = notifications.filter((notification) => notification.Type === "Result").length;
  const eventCount = notifications.filter((notification) => notification.Type === "Event").length;

  return (
    <Box sx={{ pt: { xs: 4, md: 7 } }}>
      <Box sx={{ mb: { xs: 5, md: 7 } }}>
        <Typography sx={{ color: "text.secondary", fontSize: 18, mb: 1.2 }}>
          Store-like browsing for campus updates.
        </Typography>
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: "2.8rem", md: "5.1rem" },
            lineHeight: 1,
            mb: 2,
          }}
        >
          Notifications.{" "}
          <Box component="span" sx={{ color: "text.secondary" }}>
            Stay ahead on campus.
          </Box>
        </Typography>
        <Typography sx={{ color: "text.secondary", fontSize: { xs: 16, md: 20 }, maxWidth: 720 }}>
          Browse placements, results and events in a calmer, premium interface inspired by modern product store layouts.
        </Typography>
      </Box>

      <Paper
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: "30px",
          mb: 4,
          background: "rgba(255,255,255,0.82)",
          backdropFilter: "blur(18px)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ alignItems: { md: "center" } }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 14, color: "text.secondary", mb: 0.8 }}>
              Curated today
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Chip label="Demo Mode" variant="outlined" />
              <Chip label={`${newCount} New`} color="primary" />
              <Chip label={`${placementCount} Placements`} variant="outlined" />
              <Chip label={`${resultCount} Results`} variant="outlined" />
              <Chip label={`${eventCount} Events`} variant="outlined" />
            </Stack>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <Select value={filterType} displayEmpty onChange={(event) => handleFilterChange(event.target.value)}>
                <MenuItem value="">All notifications</MenuItem>
                {TYPES.filter(Boolean).map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button startIcon={<RefreshIcon />} onClick={load} variant="contained">
              Refresh shelf
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: "1.8rem", md: "2.3rem" } }}>
          All notifications
        </Typography>
        <Chip
          icon={<ArrowOutwardIcon />}
          label="Curated grid"
          variant="outlined"
          sx={{ display: { xs: "none", sm: "inline-flex" } }}
        />
      </Box>

      <Divider sx={{ borderColor: "rgba(29,29,31,0.08)", mb: 3 }} />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              xl: "repeat(3, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={260}
              sx={{ borderRadius: "32px" }}
            />
          ))}
        </Box>
      ) : notifications.length === 0 ? (
        <Paper sx={{ p: 4, borderRadius: "30px", textAlign: "center" }}>
          <Typography color="text.secondary">No notifications found.</Typography>
        </Paper>
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(280px, 1fr)",
                sm: "repeat(2, minmax(0, 1fr))",
                xl: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2.25,
              pb: 1,
            }}
          >
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.ID}
                notification={notification}
                isNew={!viewedIds.has(notification.ID)}
              />
            ))}
          </Box>

          <Paper
            sx={{
              mt: 4,
              p: { xs: 2.25, md: 3 },
              borderRadius: "30px",
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: { md: "center" },
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 14, color: "text.secondary", mb: 0.7 }}>
                Page controls
              </Typography>
              <Typography sx={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.04em" }}>
                Continue browsing
              </Typography>
            </Box>
            <Pagination
              count={10}
              page={page}
              color="primary"
              shape="rounded"
              onChange={(_, value) => {
                logger.info("state", `Page changed | page=${value}`);
                setPage(value);
              }}
            />
          </Paper>
        </>
      )}
    </Box>
  );
}
