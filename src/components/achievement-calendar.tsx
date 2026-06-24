"use client";

import { useMemo } from "react";
import { getMedicationRecords, getBloodPressureRecords } from "@/lib/db";
import { motion } from "framer-motion";

const DAY_NAMES = ["一", "二", "三", "四", "五", "六", "日"];

export function AchievementCalendar() {
  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  // Medication records (all, for streak)
  const allMedRecords = useMemo(() => getMedicationRecords(), []);

  // Current month data
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthMeds = useMemo(
    () => allMedRecords.filter((r) => r.date.startsWith(prefix) && r.taken),
    [allMedRecords, prefix]
  );
  const monthBPs = useMemo(() => {
    const bpRecords = getBloodPressureRecords();
    const bpByDate = new Map<string, boolean>();
    bpRecords
      .filter((r) => r.date.startsWith(prefix))
      .forEach((r) => bpByDate.set(r.date.slice(0, 10), true));
    return bpByDate;
  }, [prefix]);

  // Build day-by-day data
  const dayData = useMemo(() => {
    const map = new Map<string, { med: boolean; bp: boolean }>();
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${prefix}-${String(d).padStart(2, "0")}`;
      map.set(key, { med: false, bp: false });
    }
    monthMeds.forEach((r) => {
      const entry = map.get(r.date);
      if (entry) entry.med = true;
    });
    monthBPs.forEach((_, date) => {
      const entry = map.get(date);
      if (entry) entry.bp = true;
    });
    return map;
  }, [monthMeds, monthBPs, prefix, daysInMonth]);

  // Streak (full-history)
  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const found = allMedRecords.some((r) => r.date === key && r.taken);
      if (found) s++;
      else if (i > 0) break;
    }
    return s;
  }, [allMedRecords, today]);

  // Build calendar cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const medDays = monthMeds.length;
  const bpDays = monthBPs.size;

  return (
    <div className="rounded-3xl bg-white/70 backdrop-blur-xl border border-white/30 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-[#4A5D4A]">
          {year}年 {month + 1}月 · 打卡日历
        </h3>
        <div className="flex items-center gap-3 text-[10px] text-[#7A8F7A]">
          <span><span className="inline-block size-2 rounded-full bg-[#8DB48E] mr-1 align-middle" />服药</span>
          <span><span className="inline-block size-2 rounded-full bg-[#7EC8E3] mr-1 align-middle" />测压</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {DAY_NAMES.map((name) => (
          <div key={name} className="text-center text-[10px] text-[#A8C5A0] py-1 font-medium">{name}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e${i}`} />;
          const key = `${prefix}-${String(day).padStart(2, "0")}`;
          const data = dayData.get(key);
          const med = data?.med ?? false;
          const bp = data?.bp ?? false;
          const isToday = day === today.getDate();

          return (
            <motion.div
              key={key}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: day * 0.006, type: "spring", stiffness: 200, damping: 18 }}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-lg text-xs transition-colors
                ${isToday ? "ring-1 ring-[#8DB48E] bg-[#8DB48E]/5" : ""}
                ${med || bp ? "" : ""}
              `}
            >
              <span className={`text-[11px] font-medium ${isToday ? "text-[#4A5D4A]" : "text-[#7A8F7A]"}`}>
                {day}
              </span>
              <div className="flex gap-[2px] mt-0.5 h-2 items-center">
                {med && <span className="size-[5px] rounded-full bg-[#8DB48E]" />}
                {bp && <span className="size-[5px] rounded-full bg-[#7EC8E3]" />}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary bar */}
      <div className="mt-3 pt-3 border-t border-[#A8C5A0]/20 flex items-center justify-around text-xs text-[#7A8F7A]">
        <div className="text-center">
          <p className="text-lg font-bold text-[#8DB48E]">{medDays}</p>
          <p className="text-[10px]">服药天数</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-[#7EC8E3]">{bpDays}</p>
          <p className="text-[10px]">测压次数</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-[#E8A87C]">{streak}</p>
          <p className="text-[10px]">连续天数</p>
        </div>
      </div>
    </div>
  );
}
