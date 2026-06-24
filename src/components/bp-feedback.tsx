"use client";

import { getPreviousBPRecord } from "@/lib/db";
import { motion } from "framer-motion";

interface BPFeedbackProps {
  systolic: number;
  diastolic: number;
}

function getFeedback(sys: number, dia: number, prevSys?: number): { text: string; emoji: string; color: string } {
  const elevated = sys > 140 || dia > 90;

  if (elevated) {
    if (prevSys !== undefined && sys < prevSys) {
      return { text: "比上次降低了，很好，继续关注", emoji: "🌱", color: "#E8A87C" };
    }
    return { text: "今天有点偏高，记得好好休息", emoji: "🍃", color: "#E8A87C" };
  }

  if (prevSys !== undefined) {
    const diff = sys - prevSys;
    if (diff < -5) return { text: "血压控制得不错，保持下去", emoji: "✨", color: "#8DB48E" };
    if (diff > 5) return { text: "比上次稍高一点，多休息观察一下", emoji: "🌿", color: "#A8C5A0" };
    return { text: "和上次差不多，状态很稳定", emoji: "🌟", color: "#8DB48E" };
  }

  return { text: "很好的开始，继续坚持记录", emoji: "🌱", color: "#8DB48E" };
}

export function BPFeedback({ systolic, diastolic }: BPFeedbackProps) {
  const prev = getPreviousBPRecord();
  const { text, emoji, color } = getFeedback(systolic, diastolic, prev?.systolic);

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="text-center py-4"
    >
      <p className="text-lg" style={{ color }}>{emoji}</p>
      <p className="text-sm font-medium mt-1" style={{ color }}>{text}</p>
      <p className="text-xs text-[#7A8F7A] mt-1">
        {systolic}/{diastolic} mmHg
      </p>
    </motion.div>
  );
}
