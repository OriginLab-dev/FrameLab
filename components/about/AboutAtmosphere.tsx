"use client";

import { useEffect, useRef } from "react";
import styles from "./AboutPage.module.css";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  kind: "copper" | "teal" | "mist";
  alpha: number;
}

export function AboutAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 22 : 44;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.00009,
      vy: -0.00004 - Math.random() * 0.00008,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.014,
      kind: i % 5 === 0 ? "copper" : i % 3 === 0 ? "teal" : "mist",
      alpha: 0.14 + Math.random() * 0.24,
    }));

    let rafId = 0;
    let scrollTimeout = 0;
    let paused = false;

    const draw = () => {
      if (paused) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        pt.x = (pt.x + pt.vx + 1) % 1;
        pt.y = (pt.y + pt.vy + 1) % 1;
        pt.phase += pt.speed;

        const alpha = pt.alpha * (0.65 + 0.35 * Math.sin(pt.phase));
        if (pt.kind === "copper") {
          ctx.fillStyle = `rgba(232, 152, 110, ${alpha.toFixed(3)})`;
        } else if (pt.kind === "teal") {
          ctx.fillStyle = `rgba(83, 187, 186, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(233, 242, 249, ${(alpha * 0.75).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const pauseWhileScrolling = () => {
      paused = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        paused = false;
        rafId = window.requestAnimationFrame(draw);
      }, 140);
    };

    rafId = window.requestAnimationFrame(draw);
    window.addEventListener("scroll", pauseWhileScrolling, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(scrollTimeout);
      window.removeEventListener("scroll", pauseWhileScrolling);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className={styles.atmosphereLayer} aria-hidden="true">
      <div className={styles.ambientOrbCopper} data-ambient-orb="copper" />
      <div className={styles.ambientOrbTeal} data-ambient-orb="teal" />
      <canvas ref={canvasRef} className={styles.ambientParticles} />
    </div>
  );
}
