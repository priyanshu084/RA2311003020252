"use client";

import { ReactElement, useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Skeleton,
  Slider,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import RefreshIcon from "@mui/icons-material/Refresh";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import EventIcon from "@mui/icons-material/Event";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import {
  fetchNotifications,
  getPriorityNotifications,
  Notification,
  NotificationType,
} from "@/lib/notifications";
import NotificationCard from "./NotificationCard";
import { logger } from "@/logging_middleware";

const FILTER_OPTIONS: { value: NotificationType | ""; label: string; icon: ReactElement }[] = [
  { value: "", label: "All", icon: <StarIcon sx={{ fontSize: 16 }} /> },
  { value: "Placement", label: "Placement", icon: <WorkIcon sx={{ fontSize: 16 }} /> },
  { value: "Result", label: "Result", icon: <SchoolIcon sx={{ fontSize: 16 }} /> },
  { value: "Event", label: "Event", icon: <EventIcon sx={{ fontSize: 16 }} /> },
];

export default function PriorityInboxClient() {
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topN, setTopN] = useState(10);
  const [filterType, setFilterType] = useState<NotificationType | "">("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    logger.info("page", "Priority Inbox page load started");

    try {
      const data = await fetchNotifications({ limit: 100, page: 1 });
      const items = data.notifications ?? [];
      setAllNotifications(items);
      logger.info("state", `All notifications fetched for priority | count=${items.length}`);
    } catch (err) {
      setError("Failed to load notifications.");
      logger.error("page", `Priority Inbox load failed | ${String(err)}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    logger.info("page", "Priority Inbox page mounted");
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  const priority = useMemo(() => {
    const source = filterType
      ? allNotifications.filter((notification) => notification.Type === filterType)
      : allNotifications;

    return getPriorityNotifications(source, topN);
  }, [allNotifications, filterType, topN]);

  useEffect(() => {
    logger.info(
      "state",
      `Priority inbox recalculated | topN=${topN} filter=${filterType || "all"} shown=${priority.length}`,
    );
  }, [filterType, priority, topN]);

  const placementCount = priority.filter((notification) => notification.Type === "Placement").length;
  const resultCount = priority.filter((notification) => notification.Type === "Result").length;
  const eventCount = priority.filter((notification) => notification.Type === "Event").length;

  return (
    <Box sx={{ pt: { xs: 4, md: 7 } }}>
      <Box sx={{ mb: { xs: 5, md: 7 } }}>
        <Typography sx={{ color: "text.secondary", fontSize: 18, mb: 1.2 }}>
          A curated shelf ranked by signal and recency.
        </Typography>
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: "2.8rem", md: "5.1rem" },
            lineHeight: 1,
            mb: 2,
          }}
        >
          Priority Inbox.{" "}
          <Box component="span" sx={{ color: "text.secondary" }}>
            Focus on what matters first.
          </Box>
        </Typography>
        <Typography sx={{ color: "text.secondary", fontSize: { xs: 16, md: 20 }, maxWidth: 760 }}>
          This view promotes placement opportunities first, then results, then events, while still honoring freshness.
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
        <Stack spacing={3}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ alignItems: { md: "center" } }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 14, color: "text.secondary", mb: 0.8 }}>
                Curated now
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                <Chip label="Demo Mode" variant="outlined" />
                <Chip label={`${placementCount} Placements`} color="primary" />
                <Chip label={`${resultCount} Results`} variant="outlined" />
                <Chip label={`${eventCount} Events`} variant="outlined" />
              </Stack>
            </Box>
            <Button startIcon={<RefreshIcon />} onClick={load} variant="contained">
              Refresh ranking
            </Button>
          </Stack>

          <Divider sx={{ borderColor: "rgba(29,29,31,0.08)" }} />

          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={3}
            sx={{ alignItems: { lg: "center" } }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 14, color: "text.secondary", mb: 1 }}>
                Show top notifications
              </Typography>
              <Slider
                value={topN}
                min={5}
                max={20}
                step={5}
                marks={[
                  { value: 5, label: "5" },
                  { value: 10, label: "10" },
                  { value: 15, label: "15" },
                  { value: 20, label: "20" },
                ]}
                onChange={(_, value) => {
                  logger.info("state", `Top-N slider changed | topN=${value}`);
                  setTopN(value as number);
                }}
                color="primary"
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 14, color: "text.secondary", mb: 1 }}>
                Filter category
              </Typography>
              <ToggleButtonGroup
                value={filterType}
                exclusive
                size="small"
                onChange={(_, value) => {
                  if (value !== null) {
                    logger.info("state", `Priority filter changed | type=${value || "all"}`);
                    setFilterType(value);
                  }
                }}
                sx={{ flexWrap: "wrap", gap: 1 }}
              >
                {FILTER_OPTIONS.map((option) => (
                  <ToggleButton key={option.value} value={option.value} sx={{ px: 2 }}>
                    {option.icon}
                    <Box component="span" sx={{ ml: 0.7 }}>
                      {option.label}
                    </Box>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: "1.8rem", md: "2.3rem" } }}>
          Ranked picks
        </Typography>
        <Chip icon={<AutoAwesomeIcon />} label={`Top ${topN}`} color="primary" variant="outlined" />
      </Box>

      <Divider sx={{ borderColor: "rgba(29,29,31,0.08)", mb: 3 }} />

      <Alert
        severity="info"
        icon={<StarIcon />}
        sx={{
          mb: 3,
          borderRadius: "24px",
          backgroundColor: "rgba(0,113,227,0.06)",
        }}
      >
        Priority score = type weight x 1000 + recency. Placements lead, then results, then events.
      </Alert>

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
      ) : priority.length === 0 ? (
        <Paper sx={{ p: 4, borderRadius: "30px", textAlign: "center" }}>
          <Typography color="text.secondary">No notifications found.</Typography>
        </Paper>
      ) : (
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
          {priority.map((notification, index) => (
            <NotificationCard key={notification.ID} notification={notification} rank={index + 1} />
          ))}
        </Box>
      )}
    </Box>
  );
}
