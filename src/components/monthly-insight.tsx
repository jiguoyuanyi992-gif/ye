"use client";

import { useMemo } from "react";
import { getMedicationRecords, getBloodPressureRecords } from "@/lib/db";
import { calculateStats } from "@/lib/stats";
import { getCurrentMonth } from "@/lib/utils";
import { GlassCard } from "./glass-card";
import { motion } from "framer-motion";

interface Insight {
  emoji: string;
  text: string;
  color: string;
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export function MonthlyInsight() {
  const insights = useMemo(() => {
    const list: Insight[] = [];
    const meds = getMedicationRecords();
    const bps = getBloodPressureRecords();
    const stats = calculateStats(meds, bps, getCurrentMonth());

    // Adherence
    if (stats.adherenceRate >= 90) {
      list.push({ emoji: "🌟", text: `本月服药率${stats.adherenceRate}%，几乎每天都坚持，非常棒！`, color: "#8DB48E" });
    } else if (stats.adherenceRate >= 70) {
      list.push({ emoji: "👍", text: `本月服药率${stats.adherenceRate}%，大部分天数都坚持了，继续加油！`, color: "#A8C5A0" });
    } else if (stats.adherenceRate >= 50) {
      list.push({ emoji: "💪", text: `本月服药率${stats.adherenceRate}%，还有提升空间，下个月继续努力`, color: "#E8A87C" });
    } else if (stats.adherenceRate > 0) {
      list.push({ emoji: "🌱", text: `本月服药率${stats.adherenceRate}%，可以从每天定时提醒开始改善`, color: "#E8A87C" });
    } else {
      list.push({ emoji: "💊", text: "本月还没有服药记录，记得按时吃药很重要", color: "#7A8F7A" });
    }

    // Streak
    if (stats.streak >= 30) {
      list.push({ emoji: "🔥", text: `连续坚持${stats.streak}天，整整一个月，太了不起了！`, color: "#E8A87C" });
    } else if (stats.streak >= 14) {
      list.push({ emoji: "✨", text: `连续坚持${stats.streak}天，已经形成习惯了，继续保持`, color: "#8DB48E" });
    } else if (stats.streak >= 7) {
      list.push({ emoji: "🌿", text: `连续坚持${stats.streak}天，一周以上的坚持很不容易`, color: "#8DB48E" });
    } else if (stats.streak > 0) {
      list.push({ emoji: "🌱", text: `连续坚持${stats.streak}天，好的开始是成功的一半`, color: "#A8C5A0" });
    }

    // BP measurements
    if (stats.measurementCount === 0) {
      list.push({ emoji: "❤️", text: "本月还没有测过血压，建议每周测量1-2次", color: "#7A8F7A" });
    } else if (stats.measurementCount < 4) {
      list.push({ emoji: "📊", text: `本月测压${stats.measurementCount}次，建议每周至少测1次`, color: "#A8C5A0" });
    } else if (stats.measurementCount >= 10) {
      list.push({ emoji: "✅", text: `本月测压${stats.measurementCount}次，坚持监测得很好`, color: "#8DB48E" });
    }

    // Days tracking
    if (stats.totalDaysInMonth > 20) {
      list.push({ emoji: "📅", text: `本月已记录${stats.takenDays}天，坚持${stats.adherenceRate}%的天数`, color: "#7EC8E3" });
    }

    return list;
  }, []);

  if (insights.length === 0) return null;

  return (
    <div>
      <h2 className="text-base font-medium text-[#4A5D4A] mb-3">健康建议</h2>
      <div className="space-y-2">
        {insights.map((insight, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            initial="hidden"
            animate="show"
            transition={{ delay: i * 0.08 }}
          >
            <GlassCard className="py-3 px-4">
              <div className="flex items-start gap-2">
                <span className="text-base mt-0.5 shrink-0">{insight.emoji}</span>
                <span className="text-sm text-[#4A5D4A] leading-relaxed">{insight.text}</span>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
