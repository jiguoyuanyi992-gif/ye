"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, HeartPulse, TrendingUp, BarChart3, Moon } from "lucide-react";
import { sounds } from "@/lib/sounds";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "首页", icon: Home },
  { href: "/bp-record", label: "记录", icon: HeartPulse },
  { href: "/sleep", label: "助眠", icon: Moon },
  { href: "/bp-trend", label: "趋势", icon: TrendingUp },
  { href: "/stats", label: "统计", icon: BarChart3 },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/70 backdrop-blur-xl border-t border-white/30">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => sounds.navigate()}
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-2xl transition-colors",
                isActive ? "text-[#8DB48E]" : "text-[#7A8F7A] hover:text-[#4A5D4A]"
              )}
            >
              <Icon size={22} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
