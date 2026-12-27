"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./LoadingOverlay.module.css";

const SESSION_FLAG = "framelab_loader_seen";

interface LoadingOverlayProps {
  imageUrls: string[];
  onReady?: () => void;
}

export function LoadingOverlay({ imageUrls, onReady }: LoadingOverlayProps) {
  const [phase, setPhase] = useState<"loading" | "exiting" | "done">("loading");
  const [percent, setPercent] = useState(0);
  const fillRef = useRef<HTMLDivElement>(null);
  const dotTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_FLAG) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen || reducedMotion) {
      setPercent(100);
      setPhase("done");
      onReady?.();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let exitTimer = 0;
    let loadedCount = 0;
    const totalAssets = Math.max(imageUrls.length, 1);
    let targetProgress = 20;
    let currentProgress = 0;
    const startTime = performance.now();

    const applyProgress = (val: number) => {
      const clamped = Math.min(100, Math.max(0, val));
      const ratio = clamped / 100;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (dotTrackRef.current) {
        dotTrackRef.current.style.transform = `translateX(${clamped.toFixed(2)}%)`;
      }
      setPercent(Math.round(clamped));
    };

    const preloadImages = imageUrls.map((src) => {
      const img = new window.Image();
      img.onload = img.onerror = () => {
        loadedCount += 1;
        targetProgress = Math.round((loadedCount / totalAssets) * 100);
      };
      img.src = src;
      return img;
    });

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const timeProgress = Math.min(100, (elapsed / 650) * 100);
      const goal = elapsed > 950 ? 100 : Math.min(targetProgress, timeProgress);
      currentProgress += (goal - currentProgress) * 0.22;

      if (elapsed > 1100 || currentProgress >= 99.2) {
        applyProgress(100);
        try {
          sessionStorage.setItem(SESSION_FLAG, "1");
        } catch {
          // ignore storage errors
        }
        setPhase("exiting");
        onReady?.();
        exitTimer = window.setTimeout(() => {
          if (!cancelled) setPhase("done");
        }, 440);
        return;
      }

      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    applyProgress(0);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      preloadImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [imageUrls, onReady]);

  if (phase === "done") {
    return null;
  }

  const formattedPercent = `${percent < 10 ? "0" : ""}${percent}%`;

  return (
    <div
      aria-live="polite"
      aria-hidden={phase === "exiting"}
      className={`${styles.overlay} ${
        phase === "exiting" ? styles.overlayExiting : ""
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        fill="none"
        className={styles.ring}
      >
        <circle cx="400" cy="400" r="240" stroke="#293237" strokeWidth="1" />
        <circle
          cx="400"
          cy="400"
          r="320"
          stroke="#293237"
          strokeWidth="1"
          strokeDasharray="3 9"
        />
      </svg>

      <div className={styles.centerpiece}>
        <div className={styles.brandStack}>
          <svg
            viewBox="0 0 56 56"
            fill="none"
            aria-hidden="true"
            className={styles.markSvg}
          >
            <rect
              x="8"
              y="8"
              width="28"
              height="28"
              rx="4"
              stroke="#E8986E"
              strokeWidth="1.5"
              className={styles.frameCopper}
            />
            <rect
              x="20"
              y="20"
              width="28"
              height="28"
              rx="4"
              stroke="#53BBBA"
              strokeWidth="1.5"
              className={styles.frameTeal}
            />
          </svg>
          <span className={styles.title}>FrameLab</span>
        </div>

        <div className={styles.progressGroup}>
          <div className={styles.metaRow}>
            <span className={styles.status}>
              {percent >= 100 ? "READY" : "LOADING ARCHIVE"}
            </span>
            <span className={styles.percent}>{formattedPercent}</span>
          </div>

          <div className={styles.track}>
            <div
              ref={fillRef}
              className={styles.fill}
              style={{ transform: "scaleX(0)" }}
            />
            <div
              ref={dotTrackRef}
              className={styles.dotTrack}
              style={{ transform: "translateX(0%)" }}
            >
              <span className={styles.dot} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
