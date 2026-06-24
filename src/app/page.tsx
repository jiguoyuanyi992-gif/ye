"use client";

import { PageTransition } from "@/components/page-transition";
import { Greeting } from "@/components/greeting";
import { CheckInCard } from "@/components/check-in-card";
import { TaskCard } from "@/components/task-card";
import { WaterTracker } from "@/components/water-tracker";
import { AdviceCard } from "@/components/advice-card";
import { NightShiftToggle } from "@/components/night-shift-settings";
import { BPEntryButton } from "@/components/bp-entry-button";

export default function HomePage() {
  return (
    <PageTransition>
      <Greeting />
      <CheckInCard />
      <TaskCard />
      <WaterTracker />
      <AdviceCard />
      <NightShiftToggle />
      <div className="mt-2">
        <BPEntryButton />
      </div>
    </PageTransition>
  );
}
