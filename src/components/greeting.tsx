"use client";

import { useGreeting } from "@/hooks/use-greeting";

export function Greeting() {
  const { greeting, subGreeting } = useGreeting();

  if (!greeting) return null;

  return (
    <div className="mb-6 relative z-10">
      <h1 className="text-2xl font-semibold text-[#4A5D4A] mb-1">{greeting}</h1>
      <p className="text-sm text-[#7A8F7A]">{subGreeting}</p>
    </div>
  );
}
