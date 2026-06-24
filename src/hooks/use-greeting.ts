"use client";

import { useState, useEffect } from "react";
import { getTimeSegment } from "@/lib/utils";
import { getGreeting } from "@/data/greetings";

interface GreetingData {
  greeting: string;
  subGreeting: string;
}

export function useGreeting(): GreetingData {
  const [greeting, setGreeting] = useState<GreetingData>({ greeting: "", subGreeting: "" });

  useEffect(() => {
    // Force re-evaluation on mount — getTimeSegment is night-shift aware
    const seg = getTimeSegment();
    const all = getGreeting();
    setGreeting(all);
  }, []);

  return greeting;
}
