"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "./glass-card";
import { ClickRipple } from "./click-ripple";
import { sounds } from "@/lib/sounds";
import { checkInToday, hasCheckedInToday, getCheckInStreak, getTodaysCheckInMood } from "@/lib/db";
import { MoodPicker } from "./mood-picker";
import { motion } from "framer-motion";
import { Check, Flame, Leaf } from "lucide-react";
import type { MoodType } from "@/lib/types";

export function CheckInCard() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [streak, setStreak] = useState(0);
  const [mood, setMood] = useState<MoodType | undefined>(undefined);
  const [showMood, setShowMood] = useState(false);

  useEffect(() => {
    setCheckedIn(hasCheckedInToday());
    setStreak(getCheckInStreak());
    setMood(getTodaysCheckInMood());
  }, []);

  const handleCheckIn = () => {
    checkInToday();
    setCheckedIn(true);
    setStreak(getCheckInStreak());
    setShowMood(true);
    sounds.success();
  };

  const handleMood = (m: MoodType) => {
    setMood(m);
    setShowMood(false);
  };

  const milestone = getMilestoneText(streak);

  return (
    <GlassCard className="mb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-medium text-[#4A5D4A]">
          {checkedIn ? "今日已签到" : "今日签到"}
        </h2>
        {streak > 0 && (
          <div className="flex items-center gap-1 text-sm text-[#E8A87C]">
            <Flame size={15} />
            <span className="font-medium">{streak} 天</span>
          </div>
        )}
      </div>

      {checkedIn ? (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center justify-center gap-3 py-2"
        >
          <div className="w-10 h-10 rounded-full bg-[#8DB48E]/15 flex items-center justify-center shrink-0">
            <Check size={20} strokeWidth={3} className="text-[#8DB48E]" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-[#4A5D4A]">
              签到成功 {mood ? getMoodEmoji(mood) : ""}
            </p>
            {milestone && <p className="text-xs text-[#7A8F7A] mt-0.5">{milestone}</p>}
          </div>
        </motion.div>
      ) : (
        <ClickRipple
          onClick={handleCheckIn}
          className="w-full rounded-2xl bg-[#8DB48E] text-white py-3 font-medium text-base flex items-center justify-center gap-2 hover:bg-[#7BA37E] transition-colors"
        >
          <motion.span
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex items-center gap-2"
          >
            <Leaf size={18} />
            点击签到
          </motion.span>
        </ClickRipple>
      )}

      {showMood && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-3 pt-3 border-t border-[#A8C5A0]/20"
        >
          <MoodPicker current={mood} onSelect={handleMood} />
        </motion.div>
      )}

      {checkedIn && !showMood && (
        <button
          onClick={() => setShowMood(true)}
          className="mt-2 text-[10px] text-[#A8C5A0] hover:text-[#7A8F7A] transition-colors w-full text-center"
        >
          {mood ? "修改心情" : "记录心情"}
        </button>
      )}
    </GlassCard>
  );
}

function getMilestoneText(streak: number): string {
  if (streak >= 30) return "坚持一整月了，真了不起";
  if (streak >= 21) return "21天习惯养成，太棒了";
  if (streak >= 14) return "连续两周，继续加油";
  if (streak >= 7) return "坚持一周了，做得很好";
  if (streak >= 3) return "连续三天，不错的开始";
  return "";
}

function getMoodEmoji(m: MoodType): string {
  const map: Record<MoodType, string> = { happy: "😊", calm: "😌", neutral: "😐", tired: "😴", anxious: "😰" };
  return map[m] || "";
}
