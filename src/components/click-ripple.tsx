"use client";

import { useCallback, useRef, type ReactNode, type MouseEvent } from "react";
import { sounds } from "@/lib/sounds";

const LEAF_EMOJIS = ["🍃", "🌿", "🌱"];

interface ClickRippleProps {
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent) => void;
  color?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}

export function ClickRipple({
  children,
  className = "",
  onClick,
  color,
  disabled,
  type = "button",
}: ClickRippleProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();

      sounds.click();

      // Ripple circle
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height) * 1.5;
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      ripple.className = "ripple-circle";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      if (color) ripple.style.background = color;
      e.currentTarget.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);

      // Leaf particle burst
      const leafCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < leafCount; i++) {
        const leaf = document.createElement("span");
        leaf.className = "particle";
        leaf.textContent = LEAF_EMOJIS[Math.floor(Math.random() * LEAF_EMOJIS.length)];
        leaf.style.left = `${e.clientX}px`;
        leaf.style.top = `${e.clientY}px`;
        const angle = (Math.PI * 2 * i) / leafCount + (Math.random() - 0.5) * 0.5;
        const dist = 40 + Math.random() * 50;
        leaf.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        leaf.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
        document.body.appendChild(leaf);
        setTimeout(() => leaf.remove(), 900);
      }

      onClick?.(e);
    },
    [onClick, color]
  );

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={`ripple-container ${className}`}
    >
      {children}
    </button>
  );
}
