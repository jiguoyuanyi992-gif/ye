"use client";

import { useMemo } from "react";
import { getMonthCheckIns } from "@/lib/db";
import { GlassCard } from "./glass-card";
import type { MoodType } from "@/lib/types";

const DAY_NAMES = ["一", "二", "三", "四", "五", "六", "日"];
const MOOD_EMOJI: Partial<Record<MoodType, string>> = { happy: "😊", calm: "😌", neutral: "😐", tired: "😴", anxious: "😰" };

export function CheckInCalendar() {
  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const month = today.getMonth();

  const checkIns = useMemo(() => getMonthCheckIns(year, month), [year, month]);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const todayDate = today.getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Map date string to mood
  const moodMap = useMemo(() => {
    const m = new Map<string, MoodType>();
    checkIns.forEach((ci) => { if (ci.mood) m.set(ci.date, ci.mood); });
    return m;
  }, [checkIns]);

  return (
    <GlassCard>
      <h3 className="text-sm font-medium text-[#4A5D4A] mb-3">
        {year}年 {month + 1}月
      </h3>

      <div className="grid grid-cols-7 gap-y-1 mb-3">
        {DAY_NAMES.map((name) => (
          <div key={name} className="text-center text-[10px] text-[#A8C5A0] py-1 font-medium">{name}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} />;
          const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const ci = checkIns.find((c) => c.date === ds);
          const isT = day === todayDate;
          const mood = ci?.mood ? MOOD_EMOJI[ci.mood] : undefined;
          return (
            <div
              key={ds}
              className={`relative flex flex-col items-center justify-center py-1 rounded-lg text-xs transition-colors ${
                ci ? "bg-[#8DB48E]/15 text-[#4A5D4A]" : isT ? "text-[#4A5D4A]" : "text-[#7A8F7A]"
              }`}
            >
              <span className="text-[11px] font-medium">{day}</span>
              {mood && <span className="text-[8px] leading-none">{mood}</span>}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-[#7A8F7A] border-t border-[#A8C5A0]/20 pt-2.5">
        <span>签到 {checkIns.length} 天</span>
        <span className="text-[#8DB48E]">{checkIns.length}/{daysInMonth}</span>
      </div>
    </GlassCard>
  );
}
