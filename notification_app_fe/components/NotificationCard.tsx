"use client";

import { ReactElement } from "react";
import { Box, Card, CardContent, Chip, Tooltip, Typography } from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import EventIcon from "@mui/icons-material/Event";
import FiberNewIcon from "@mui/icons-material/FiberNew";
import { Notification, NotificationType } from "@/lib/notifications";

interface Props {
  notification: Notification;
  isNew?: boolean;
  rank?: number;
}

const TYPE_CONFIG: Record<
  NotificationType,
  {
    accent: string;
    bg: string;
    color: "success" | "warning" | "secondary";
    icon: ReactElement;
    label: string;
  }
> = {
  Placement: {
    accent: "#0071e3",
    bg: "linear-gradient(180deg, #eff7ff 0%, #ffffff 100%)",
    color: "success",
    icon: <WorkIcon sx={{ fontSize: 16 }} />,
    label: "Placement",
  },
  Result: {
    accent: "#bf4800",
    bg: "linear-gradient(180deg, #fff7ef 0%, #ffffff 100%)",
    color: "warning",
    icon: <SchoolIcon sx={{ fontSize: 16 }} />,
    label: "Result",
  },
  Event: {
    accent: "#6e6e73",
    bg: "linear-gradient(180deg, #f5f5f7 0%, #ffffff 100%)",
    color: "secondary",
    icon: <EventIcon sx={{ fontSize: 16 }} />,
    label: "Event",
  },
};

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationCard({ notification, isNew = false, rank }: Props) {
  const config = TYPE_CONFIG[notification.Type];

  return (
    <Card
      sx={{
        width: "100%",
        minHeight: { xs: 240, md: 260 },
        borderRadius: "32px",
        overflow: "hidden",
        border: "1px solid rgba(29,29,31,0.08)",
        background: config.bg,
        boxShadow: "0 22px 40px rgba(15, 23, 42, 0.08)",
        scrollSnapAlign: "start",
      }}
    >
      <CardContent
        sx={{
          p: "24px !important",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "18px",
              background: config.accent,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              boxShadow: `0 16px 28px ${config.accent}30`,
            }}
          >
            {config.icon}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Chip label={config.label} size="small" sx={{ backgroundColor: "#fff", color: "text.primary" }} />
              {isNew && (
                <Chip
                  icon={<FiberNewIcon sx={{ fontSize: "14px !important" }} />}
                  label="New"
                  size="small"
                  sx={{ backgroundColor: "rgba(0,113,227,0.08)", color: "#0071e3" }}
                />
              )}
            </Box>
            {rank && (
              <Typography sx={{ mt: 1.25, fontSize: 14, color: "text.secondary" }}>
                Ranked #{rank}
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontSize: { xs: 22, md: 26 },
              lineHeight: 1.12,
              letterSpacing: "-0.04em",
              fontWeight: 700,
              mb: 1.25,
              display: "-webkit-box",
              WebkitLineClamp: 4,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {notification.Message}
          </Typography>
          <Typography
            sx={{
              color: "text.secondary",
              fontSize: 14,
              maxWidth: 320,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            Important campus updates, arranged for quick scanning without the clutter of a traditional dashboard.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.3 }}>
              Received
            </Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
              {formatTimestamp(notification.Timestamp)}
            </Typography>
          </Box>
          <Tooltip title={notification.ID} placement="top">
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 12,
                maxWidth: 120,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {notification.ID}
            </Typography>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
}
