"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  floating?: boolean;
}

export function GlassCard({ children, className, floating = false }: GlassCardProps) {
  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={
        floating
          ? { y: [0, -3, 0], opacity: 1 }
          : { y: 0, opacity: 1 }
      }
      transition={
        floating
          ? { y: { duration: 4, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.4 } }
          : { duration: 0.4 }
      }
      className={cn(
        "rounded-3xl bg-white/70 backdrop-blur-xl border border-white/30 p-5 shadow-sm",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
