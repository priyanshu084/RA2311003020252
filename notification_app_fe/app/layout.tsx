import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Box } from "@mui/material";
import AppThemeProvider from "@/components/AppThemeProvider";
import Navbar from "@/components/Navbar";
import ThemeRegistry from "@/components/ThemeRegistry";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CampusNotify - Campus Notification Platform",
  description: "Real-time campus notifications for placements, results & events",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className} style={{ margin: 0, minHeight: "100vh" }}>
        <ThemeRegistry>
          <AppThemeProvider>
            <Navbar />
            <Box
              component="main"
              sx={{
                maxWidth: 1280,
                mx: "auto",
                px: { xs: 2, sm: 3, md: 4 },
                pb: { xs: 7, md: 10 },
              }}
            >
              {children}
            </Box>
          </AppThemeProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
