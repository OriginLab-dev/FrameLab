"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import styles from "./AboutSpotlightCard.module.css";

interface AboutSpotlightCardProps {
  children: ReactNode;
  className?: string;
  fanItem?: boolean;
  cineCard?: boolean;
}

// Shared live cursor position across all About spotlight cards so scrolling
// under a stationary mouse immediately illuminates the right card.
const pointerState = { x: 0, y: 0, inside: false };
let subscriberCount = 0;

const handleWindowPointerMove = (e: PointerEvent) => {
  if (e.pointerType !== "mouse") return;
  pointerState.x = e.clientX;
  pointerState.y = e.clientY;
  pointerState.inside = true;
};

const handleDocumentLeave = () => {
  pointerState.inside = false;
};

export function AboutSpotlightCard({
  children,
  className = "",
  fanItem = false,
  cineCard = false,
}: AboutSpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    let spotlightActive = false;

    if (subscriberCount === 0) {
      window.addEventListener("pointermove", handleWindowPointerMove, {
        passive: true,
      });
      document.addEventListener("mouseleave", handleDocumentLeave);
    }
    subscriberCount += 1;

    const resetCard = () => {
      if (!spotlightActive && el.dataset.tilted !== "1") return;
      spotlightActive = false;
      el.style.setProperty("--spot-opacity", "0");
      if (el.dataset.tilted === "1") {
        el.dataset.tilted = "0";
        el.style.transition =
          "transform 460ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 340ms ease";
        el.style.transform = "";
        window.setTimeout(() => {
          if (el.dataset.tilted === "0") {
            el.style.transition = "";
          }
        }, 480);
      }
    };

    const updateFromPoint = (px: number, py: number) => {
      const rect = el.getBoundingClientRect();
      const inside =
        px >= rect.left &&
        px <= rect.right &&
        py >= rect.top &&
        py <= rect.bottom;

      if (!inside) {
        resetCard();
        return;
      }

      const x = px - rect.left;
      const y = py - rect.top;
      spotlightActive = true;
      el.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
      el.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
      el.style.setProperty("--spot-opacity", "1");

      // Subtle pointer-driven 3D tilt (desktop mouse only)
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion || window.innerWidth < 1024) {
        return;
      }

      const nx = Math.max(-0.5, Math.min(0.5, x / Math.max(rect.width, 1) - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, y / Math.max(rect.height, 1) - 0.5));
      const rx = -ny * 5;
      const ry = nx * 5.5;
      el.dataset.tilted = "1";
      el.style.transition = "transform 110ms ease-out, box-shadow 340ms ease";
      el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(
        2
      )}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    };

    const onScroll = () => {
      if (!pointerState.inside) return;
      const elementAtPointer = document.elementFromPoint(
        pointerState.x,
        pointerState.y
      );
      if (elementAtPointer && el.contains(elementAtPointer)) {
        updateFromPoint(pointerState.x, pointerState.y);
      } else {
        resetCard();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.inside = true;
      updateFromPoint(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      resetCard();
    };

    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      subscriberCount -= 1;
      if (subscriberCount === 0) {
        window.removeEventListener("pointermove", handleWindowPointerMove);
        document.removeEventListener("mouseleave", handleDocumentLeave);
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      data-fan-card={fanItem ? "" : undefined}
      data-cine-card={cineCard ? "" : undefined}
      className={`${styles.card} ${className}`}
    >
      <span className={styles.glow} aria-hidden="true" />
      <span className={styles.reflection} aria-hidden="true" />
      <span className={styles.borderGlow} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
