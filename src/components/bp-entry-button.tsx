"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HeartPulse } from "lucide-react";
import { ClickRipple } from "./click-ripple";

export function BPEntryButton() {
  const router = useRouter();

  return (
    <ClickRipple
      onClick={() => router.push("/bp-record")}
      className="w-full rounded-3xl bg-[#8DB48E]/20 backdrop-blur-sm border border-[#8DB48E]/30 p-5 flex items-center justify-center gap-3 text-[#4A5D4A] hover:bg-[#8DB48E]/30 transition-colors"
      color="rgba(141,180,142,0.2)"
    >
      <HeartPulse size={22} className="text-[#8DB48E]" />
      <span className="text-base font-medium">记录今天血压</span>
    </ClickRipple>
  );
}
