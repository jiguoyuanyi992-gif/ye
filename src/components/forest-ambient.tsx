"use client";

import { useEffect, useRef } from "react";

const LEAF_CHARS = ["🍃", "🌿", "🍂", "🌱"];

export function ForestAmbient() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const leaves: HTMLElement[] = [];
    const count = 10;

    for (let i = 0; i < count; i++) {
      const leaf = document.createElement("div");
      leaf.className = "leaf";
      leaf.textContent = LEAF_CHARS[i % LEAF_CHARS.length];
      leaf.style.left = `${5 + Math.random() * 90}%`;
      leaf.style.fontSize = `${12 + Math.random() * 16}px`;
      leaf.style.animationDuration = `${10 + Math.random() * 15}s`;
      leaf.style.animationDelay = `${Math.random() * 20}s`;
      container.appendChild(leaf);
      leaves.push(leaf);
    }

    return () => {
      leaves.forEach((l) => l.remove());
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
