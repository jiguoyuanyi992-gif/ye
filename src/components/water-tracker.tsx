"use client";

import { useState, useEffect, useCallback } from "react";
import { GlassCard } from "./glass-card";
import { getTodaysWater, addWaterCup, removeWaterCup } from "@/lib/db";
import { sounds } from "@/lib/sounds";
import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const SPLASH_CHARS = ["\u{1F4A7}", "\u{1F4A6}", "\u2728"];

function createSplash(x: number, y: number) {
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.textContent = SPLASH_CHARS[Math.floor(Math.random() * SPLASH_CHARS.length)];
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.fontSize = "18px";
  const angle = (Math.random() - 0.5) * Math.PI;
  const dist = 30 + Math.random() * 50;
  particle.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
  particle.style.setProperty("--dy", `${-(20 + Math.random() * 40)}px`);
  document.body.appendChild(particle);
  setTimeout(() => particle.remove(), 900);
}

export function WaterTracker() {
  const [count, setCount] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => { setCount(getTodaysWater()); }, []);

  const add = useCallback(() => {
    addWaterCup();
    setCount(getTodaysWater());
    setAnimKey((k) => k + 1);
    sounds.click();
    for (let i = 0; i < 2; i++) {
      setTimeout(() => createSplash(200 + Math.random() * 200, 200 + Math.random() * 100), i * 80);
    }
  }, []);

  const sub = useCallback(() => {
    if (count <= 0) return;
    removeWaterCup();
    setCount(getTodaysWater());
    sounds.undo();
  }, [count]);

  const pct = Math.min(count / 10, 1);

  return (
    <GlassCard className="mb-4 overflow-hidden">
      {/* HyperUI progress-bars/2 inspired water meter */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-medium text-[#4A5D4A]">喝水记录</h2>
        <div className="flex items-center gap-3">
          <button onClick={sub} disabled={count <= 0}
            className="flex size-9 items-center justify-center rounded-full bg-[#7EC8E3]/10 text-[#7EC8E3] transition-all hover:bg-[#7EC8E3]/20 disabled:opacity-30">
            <Minus size={15} />
          </button>
          <motion.span
            key={animKey}
            initial={{ scale: 0.6, y: -8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            className="min-w-[2ch] text-center text-3xl font-bold text-[#7EC8E3] tabular-nums"
          >
            {count}
          </motion.span>
          <button onClick={add}
            className="flex size-9 items-center justify-center rounded-full bg-[#7EC8E3]/10 text-[#7EC8E3] transition-all hover:bg-[#7EC8E3]/20">
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Progress bar — HyperUI progress-bars/2 pattern */}
      <div role="progressbar" aria-valuenow={count * 10} aria-valuemin={0} aria-valuemax={100}>
        <div className="mt-2 h-2 w-full rounded-full bg-[#E8E8E0] overflow-hidden">
          <motion.div
            key={animKey}
            initial={{ width: 0 }}
            animate={{ width: `${pct * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#7EC8E3] to-[#5BA8C5]"
          />
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-[#A8C5A0]">
          <span>已喝 <strong className="text-[#7EC8E3]">{count}</strong> 杯</span>
          <span>上限 10 杯</span>
        </div>
      </div>
    </GlassCard>
  );
}
