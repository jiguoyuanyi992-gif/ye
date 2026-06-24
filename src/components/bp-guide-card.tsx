"use client";

import { GlassCard } from "./glass-card";
import { Info } from "lucide-react";

const TIPS = [
  "测量前请安静休息 5 分钟",
  "坐直，双脚平放地面",
  "将袖带绑在手臂上，与心脏同高",
  "测量时不要说话",
  "建议测量两次，取平均值",
];

export function BPGuideCard() {
  return (
    <GlassCard className="mb-4 bg-[#8DB48E]/5">
      <div className="flex items-start gap-2">
        <Info size={16} className="text-[#8DB48E] mt-0.5 shrink-0" />
        <div>
          <h3 className="text-xs font-medium text-[#4A5D4A] mb-1.5">测量小贴士</h3>
          <ul className="space-y-1">
            {TIPS.map((tip, i) => (
              <li key={i} className="text-[11px] text-[#7A8F7A] flex items-start gap-1.5">
                <span className="text-[#A8C5A0]">·</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </GlassCard>
  );
}
