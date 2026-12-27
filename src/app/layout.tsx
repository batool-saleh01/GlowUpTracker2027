import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import AppShell from "@/shared/layout/AppShell";
import ThemeSync from "@/shared/theme/ThemeSync";
import "./globals.css";
import DateHeader from "@/shared/ui/DateHeader";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-arabic",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = { title: "Glow Up 2027" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        <ThemeSync />
          <AppShell><DateHeader />{children}</AppShell>      </body>
    </html>
  );
}