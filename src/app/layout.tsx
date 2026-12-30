import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import AppShell from "@/shared/layout/AppShell";
import ThemeSync from "@/shared/theme/ThemeSync";
import DateHeader from "@/shared/ui/DateHeader";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--font-arabic" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = { title: "Glow Up 2027", applicationName: "Glow Up 2027" };
export const viewport: Viewport = { themeColor: "#4A6B5D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        <SerwistProvider swUrl="/serwist/sw.js">
          <ThemeSync />
          <AppShell>
            <DateHeader />
            {children}
          </AppShell>
        </SerwistProvider>
      </body>
    </html>
  );
}