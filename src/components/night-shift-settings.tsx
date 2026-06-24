"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "./glass-card";
import { getNightShiftSettings, setNightShiftSettings } from "@/lib/db";
import { motion } from "framer-motion";
import { Moon } from "lucide-react";

const OFFSETS = [
  { h: 10, label: "10:00" },
  { h: 12, label: "12:00" },
  { h: 14, label: "14:00" },
  { h: 16, label: "16:00" },
];

export function NightShiftToggle() {
  const [enabled, setEnabled] = useState(false);
  const [hour, setHour] = useState(12);

  useEffect(() => {
    const s = getNightShiftSettings();
    setEnabled(s.enabled);
    setHour(s.dayStartHour);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setNightShiftSettings({ enabled: next, dayStartHour: hour });
  };

  const changeHour = (h: number) => {
    setHour(h);
    setNightShiftSettings({ enabled, dayStartHour: h });
  };

  return (
    <GlassCard className="mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Moon size={18} className="text-[#7EC8E3]" />
          <span className="text-sm font-medium text-[#4A5D4A]">夜班模式</span>
        </div>

        {/* HyperUI toggles/4 inspired toggle */}
        <label className="relative block h-7 w-12 rounded-full transition-colors has-checked:bg-[#8DB48E] [-webkit-tap-highlight-color:transparent]" style={{ backgroundColor: enabled ? "#8DB48E" : "#D0D0C8" }}>
          <input type="checkbox" checked={enabled} onChange={toggle} className="peer sr-only" />
          <span className="absolute inset-y-0 start-0 m-1 size-5 rounded-full transition-all bg-white shadow-sm peer-checked:start-6" />
        </label>
      </div>

      {enabled && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="mt-3 pt-3 border-t border-[#A8C5A0]/20"
        >
          <p className="text-xs text-[#7A8F7A] mb-2">新的一天从</p>
          <div className="flex gap-2">
            {OFFSETS.map((o) => (
              <button
                key={o.h}
                onClick={() => changeHour(o.h)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  hour === o.h ? "bg-[#7EC8E3] text-white" : "bg-white/60 text-[#7A8F7A]"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#A8C5A0] mt-2 leading-relaxed">
            开启后，凌晨 {hour}:00 之前的操作会计入前一天
          </p>
        </motion.div>
      )}
    </GlassCard>
  );
}
