"use client";

import { PageTransition } from "@/components/page-transition";
import { Greeting } from "@/components/greeting";
import { CheckInCard } from "@/components/check-in-card";
import { TaskCard } from "@/components/task-card";
import { WeatherCard } from "@/components/weather-card";
import { SmartSuggestion } from "@/components/smart-suggestion";
import { WaterTracker } from "@/components/water-tracker";
import { NightShiftToggle } from "@/components/night-shift-settings";
import { BPEntryButton } from "@/components/bp-entry-button";

export default function HomePage() {
  return (
    <PageTransition>
      <Greeting />
      <WeatherCard />
      <SmartSuggestion />
      <CheckInCard />
      <TaskCard />
      <WaterTracker />
      <NightShiftToggle />
      <div className="mt-2">
        <BPEntryButton />
      </div>
    </PageTransition>
  );
}
