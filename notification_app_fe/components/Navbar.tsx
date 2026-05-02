"use client";

import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={{
        top: 0,
        background: "rgba(245,245,247,0.72)",
        backdropFilter: "saturate(180%) blur(24px)",
        borderBottom: "1px solid rgba(29,29,31,0.06)",
        boxShadow: "none",
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1280,
          width: "100%",
          mx: "auto",
          minHeight: "68px !important",
          px: { xs: 2, sm: 3, md: 4 },
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "14px",
              background: "linear-gradient(135deg, #111111 0%, #4f46e5 100%)",
              display: "grid",
              placeItems: "center",
              color: "#ffffff",
              boxShadow: "0 14px 30px rgba(79,70,229,0.2)",
            }}
          >
            <NotificationsIcon sx={{ fontSize: 19 }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12, color: "text.secondary", lineHeight: 1.2 }}>
              Campus store
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.04em" }}>
              CampusNotify
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <Button
            component={Link}
            href="/"
            startIcon={<NotificationsIcon />}
            variant={pathname === "/" ? "contained" : "text"}
            color={pathname === "/" ? "primary" : "inherit"}
            sx={{
              color: pathname === "/" ? "#fff" : "text.primary",
              backgroundColor: pathname === "/" ? "primary.main" : "transparent",
            }}
          >
            All Notifications
          </Button>
          <Button
            component={Link}
            href="/priority"
            startIcon={<StarIcon />}
            variant={pathname === "/priority" ? "contained" : "text"}
            color={pathname === "/priority" ? "primary" : "inherit"}
            sx={{
              color: pathname === "/priority" ? "#fff" : "text.primary",
              backgroundColor: pathname === "/priority" ? "primary.main" : "transparent",
            }}
          >
            Priority Inbox
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
