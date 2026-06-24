"use client";

import { useState, useEffect } from "react";
import { QUOTES } from "@/data/quotes";

function seedFromDate(): number {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  return dateStr.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

function getDailyQuote(): string {
  const seed = seedFromDate();
  return QUOTES[seed % QUOTES.length];
}

export function useQuoteOfDay(): string {
  const [quote, setQuote] = useState("");

  useEffect(() => {
    const shown = sessionStorage.getItem("night-lamp-quote-shown");
    if (!shown) {
      sessionStorage.setItem("night-lamp-quote-shown", "true");
    }
    setQuote(getDailyQuote());
  }, []);

  return quote;
}

export function getQuoteForToday(): string {
  return getDailyQuote();
}
