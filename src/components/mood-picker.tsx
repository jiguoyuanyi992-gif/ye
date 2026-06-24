"use client";

import { updateMood } from "@/lib/db";
import { sounds } from "@/lib/sounds";
import { motion } from "framer-motion";
import type { MoodType } from "@/lib/types";

const MOODS: { type: MoodType; emoji: string; label: string }[] = [
  { type: "happy", emoji: "😊", label: "开心" },
  { type: "calm", emoji: "😌", label: "平静" },
  { type: "neutral", emoji: "😐", label: "一般" },
  { type: "tired", emoji: "😴", label: "疲惫" },
  { type: "anxious", emoji: "😰", label: "焦虑" },
];

interface MoodPickerProps {
  current?: MoodType;
  onSelect: (mood: MoodType) => void;
}

export function MoodPicker({ current, onSelect }: MoodPickerProps) {
  return (
    <div>
      <p className="text-xs text-[#A8C5A0] mb-2 text-center">今天心情怎么样？</p>
      <div className="flex justify-center gap-3">
        {MOODS.map((m) => (
          <motion.button
            key={m.type}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              updateMood(m.type);
              sounds.click();
              onSelect(m.type);
            }}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors ${
              current === m.type ? "bg-[#8DB48E]/15" : "hover:bg-white/50"
            }`}
          >
            <span className="text-lg">{m.emoji}</span>
            <span className="text-[9px] text-[#7A8F7A]">{m.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
