"use client";

import { GlassCard } from "./glass-card";
import { ADVICE_LIST } from "@/data/advice";

function getDailyAdvice(): string {
  const today = new Date();
  const seed = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const idx = seed.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return ADVICE_LIST[idx % ADVICE_LIST.length];
}

export function AdviceCard() {
  const advice = getDailyAdvice();

  return (
    <GlassCard className="mb-4">
      <h2 className="text-base font-medium text-[#4A5D4A] mb-2">💚 今日小建议</h2>
      <p className="text-sm text-[#7A8F7A] leading-relaxed">{advice}</p>
    </GlassCard>
  );
}
