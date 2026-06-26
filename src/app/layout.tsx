import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WelcomeQuote } from "@/components/welcome-quote";
import { BottomNav } from "@/components/bottom-nav";
import { ForestAmbient } from "@/components/forest-ambient";

export const metadata = {
  title: "夜灯 - NightLamp",
  description: "高血压健康关怀小工具，帮助养成规律服药和记录血压的习惯。",
  manifest: "/manifest.json",
  icons: { apple: "/icons/icon-192.svg" },
};

export const viewport = {
  width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false,
  themeColor: "#8DB48E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <head>
        <link rel="icon" href="/icons/icon-192.svg" sizes="192x192" />
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
      </head>
      <body className="min-h-full bg-[#F5F0EB] text-[#4A5D4A] font-sans">
        <ForestAmbient />
        <div className="relative z-10">
          <WelcomeQuote />
          <main className="max-w-md mx-auto px-5 pt-6 pb-24 min-h-screen">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}

