"use client";

import { useStats } from "@/hooks/use-stats";
import { StatsRing } from "@/components/stats-ring";
import { AchievementCalendar } from "@/components/achievement-calendar";
import { MonthlyInsight } from "@/components/monthly-insight";
import { PageTransition } from "@/components/page-transition";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function StatsPage() {
  const stats = useStats();

  return (
    <PageTransition>
      <h1 className="text-xl font-semibold text-[#4A5D4A] mb-6">本月统计</h1>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
        <motion.div variants={itemVariants}>
          <article className="flex flex-col items-center gap-4 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/30 p-6 shadow-sm">
            <div className="relative flex items-center justify-center">
              <StatsRing percentage={stats.adherenceRate} />
            </div>
            <p className="text-xs text-[#A8C5A0]">{stats.takenDays} / {stats.totalDaysInMonth} 天</p>
          </article>
        </motion.div>

        <motion.div variants={itemVariants}>
          <AchievementCalendar />
        </motion.div>

        {/* Monthly Health Insights */}
        <motion.div variants={itemVariants}>
          <MonthlyInsight />
        </motion.div>
      </motion.div>
    </PageTransition>
  );
}
