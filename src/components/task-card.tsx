"use client";

import { GlassCard } from "./glass-card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getToday } from "@/lib/utils";
import { hasTodaysBPRecord } from "@/lib/db";
import { sounds } from "@/lib/sounds";
import { Check, HeartPulse } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ClickRipple } from "./click-ripple";
import Link from "next/link";

const TASK_KEY = "night-lamp-today-tasks";

export function TaskCard() {
  const [tasks, setTasks] = useLocalStorage<Record<string, boolean>>(TASK_KEY, {});
  const today = getToday();
  const [bpDone, setBpDone] = useState(false);

  useEffect(() => {
    setBpDone(hasTodaysBPRecord());
  }, []);

  const medDone = tasks[today] ?? false;

  const toggleMedication = () => {
    const next = !(tasks[today] ?? false);
    setTasks((prev) => ({ ...prev, [today]: next }));
    if (next) {
      sounds.complete();
    } else {
      sounds.undo();
    }
  };

  return (
    <GlassCard className="mb-4">
      <h2 className="text-base font-medium text-[#4A5D4A] mb-4">今日任务</h2>

      <ClickRipple
        onClick={toggleMedication}
        className={"w-full flex items-center gap-3 p-3 rounded-2xl transition-colors text-left " + (medDone ? "bg-[#8DB48E]/15" : "bg-white/50 hover:bg-white/70")}
      >
        <span className={"w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors " + (medDone ? "bg-[#8DB48E] border-[#8DB48E]" : "border-[#A8C5A0]")}>
          {medDone && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <Check size={14} className="text-white" />
            </motion.span>
          )}
        </span>
        <span className={"text-sm " + (medDone ? "text-[#4A5D4A] line-through opacity-60" : "text-[#4A5D4A]")}>
          今日已服药
        </span>
      </ClickRipple>

      {medDone && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 text-sm text-[#8DB48E] font-medium text-center"
        >
          今天做得很好，继续保持 🌱
        </motion.p>
      )}

      <div className="mt-4 pt-4 border-t border-[#A8C5A0]/20">
        <p className="text-[11px] text-[#A8C5A0] mb-2.5 text-center tracking-wide">
          选做 · 测血压
        </p>
        {bpDone ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-sm text-[#7EC8E3]"
          >
            <Check size={15} strokeWidth={2.5} />
            <span>今日血压已记录</span>
          </motion.div>
        ) : (
          <Link href="/bp-record">
            <motion.button
              whileTap={{ scale: 0.96 }}
              className="w-full rounded-2xl bg-[#7EC8E3]/8 border border-[#7EC8E3]/20 py-2.5 flex items-center justify-center gap-2 text-sm text-[#7EC8E3] hover:bg-[#7EC8E3]/15 transition-colors"
            >
              <HeartPulse size={15} />
              <span>记录今天血压</span>
            </motion.button>
          </Link>
        )}
      </div>
    </GlassCard>
  );
}
