"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addBloodPressureRecord } from "@/lib/db";
import { sounds } from "@/lib/sounds";
import { GlassCard } from "./glass-card";
import { BPGuideCard } from "./bp-guide-card";
import { BPFeedback } from "./bp-feedback";
import { motion } from "framer-motion";
import { ArrowLeft, Save } from "lucide-react";
import { ClickRipple } from "./click-ripple";
import Link from "next/link";

export function BPRecordForm() {
  const router = useRouter();
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [lastSys, setLastSys] = useState(0);
  const [lastDia, setLastDia] = useState(0);

  const handleSave = () => {
    const sys = parseInt(systolic, 10);
    const dia = parseInt(diastolic, 10);

    if (isNaN(sys) || isNaN(dia)) {
      setError("请输入有效的数字");
      return;
    }
    if (sys < 60 || sys > 250) {
      setError("收缩压范围异常，请重新测量");
      return;
    }
    if (dia < 30 || dia > 180) {
      setError("舒张压范围异常，请重新测量");
      return;
    }

    addBloodPressureRecord(sys, dia);
    setLastSys(sys);
    setLastDia(dia);
    sounds.success();
    setSaved(true);
    setError("");

    setTimeout(() => {
      router.push("/");
    }, 2500);
  };

  if (saved) {
    return (
      <GlassCard className="text-center py-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring" }}
        >
          <p className="text-[#8DB48E] text-lg font-medium mb-1">记录已保存</p>
          <BPFeedback systolic={lastSys} diastolic={lastDia} />
          <p className="text-xs text-[#A8C5A0] mt-2">正在返回首页...</p>
        </motion.div>
      </GlassCard>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/">
          <motion.button whileTap={{ scale: 0.96 }} className="p-2 -ml-2">
            <ArrowLeft size={22} className="text-[#4A5D4A]" />
          </motion.button>
        </Link>
        <h1 className="text-xl font-semibold text-[#4A5D4A]">记录血压</h1>
      </div>

      <BPGuideCard />

      <GlassCard className="mb-4">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#4A5D4A] mb-2">收缩压（高压）</label>
            <input
              type="number" inputMode="numeric" pattern="[0-9]*"
              value={systolic}
              onChange={(e) => { setSystolic(e.target.value); setError(""); }}
              placeholder="例如 120"
              className="w-full rounded-2xl bg-white/60 border border-[#A8C5A0]/40 px-4 py-3 text-[#4A5D4A] text-lg outline-none focus:border-[#8DB48E] focus:ring-1 focus:ring-[#8DB48E]/30 transition-all placeholder:text-[#A8C5A0]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4A5D4A] mb-2">舒张压（低压）</label>
            <input
              type="number" inputMode="numeric" pattern="[0-9]*"
              value={diastolic}
              onChange={(e) => { setDiastolic(e.target.value); setError(""); }}
              placeholder="例如 80"
              className="w-full rounded-2xl bg-white/60 border border-[#A8C5A0]/40 px-4 py-3 text-[#4A5D4A] text-lg outline-none focus:border-[#8DB48E] focus:ring-1 focus:ring-[#8DB48E]/30 transition-all placeholder:text-[#A8C5A0]"
            />
          </div>

          {error && <p className="text-sm text-[#E8A87C]">{error}</p>}

          <ClickRipple
            onClick={handleSave}
            disabled={!systolic || !diastolic}
            className="w-full rounded-2xl bg-[#8DB48E] text-white py-3.5 font-medium text-base flex items-center justify-center gap-2 hover:bg-[#7BA37E] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save size={18} />
            保存记录
          </ClickRipple>
        </div>
      </GlassCard>
    </div>
  );
}
