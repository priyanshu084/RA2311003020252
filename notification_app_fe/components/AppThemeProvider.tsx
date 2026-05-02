"use client";

import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { ReactNode, useEffect } from "react";
import { initLogger } from "@/logging_middleware";
import { BEARER_TOKEN, hasValidBearerToken } from "@/lib/auth";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0071e3", contrastText: "#ffffff" },
    secondary: { main: "#6e6e73" },
    background: { default: "#f5f5f7", paper: "#ffffff" },
    text: { primary: "#1d1d1f", secondary: "#6e6e73" },
    success: { main: "#218b55" },
    warning: { main: "#b7791f" },
    error: { main: "#c62828" },
  },
  typography: {
    fontFamily: "\"Plus Jakarta Sans\", \"Segoe UI\", sans-serif",
    h1: { fontWeight: 700, letterSpacing: "-0.04em" },
    h2: { fontWeight: 700, letterSpacing: "-0.04em" },
    h3: { fontWeight: 700, letterSpacing: "-0.04em" },
    h4: { fontWeight: 700, letterSpacing: "-0.03em" },
    h5: { fontWeight: 700, letterSpacing: "-0.03em" },
    h6: { fontWeight: 600, letterSpacing: "-0.02em" },
    button: { fontWeight: 600, textTransform: "none" },
  },
  shape: { borderRadius: 24 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#f5f5f7",
          color: "#1d1d1f",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: "1px solid rgba(29,29,31,0.08)",
          boxShadow: "0 18px 45px rgba(15, 23, 42, 0.08)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 18,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
        },
      },
    },
  },
});

export default function AppThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (hasValidBearerToken()) {
      initLogger(BEARER_TOKEN);
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
