"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import styles from "./SpotlightCard.module.css";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  reveal?: boolean;
  tone?: "copper" | "teal";
}

export function SpotlightCard({
  children,
  className = "",
  reveal = false,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
    el.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
    el.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      ref={cardRef}
      data-reveal-card={reveal ? "" : undefined}
      className={`${styles.spotlightCard} ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <span className={styles.spotlightGlow} aria-hidden="true" />
      <span className={styles.spotlightBorder} aria-hidden="true" />
      <div className={styles.spotlightContent}>{children}</div>
    </div>
  );
}
