"use client";

import { useEffect, useRef } from "react";

interface StarfieldCanvasProps {
  scrollOffsetRef: React.MutableRefObject<number>;
  className?: string;
}

interface StarCluster {
  dist: number;
  angle: number;
  speed: number;
  kind: "teal" | "copper";
}

interface NebularCloud {
  dist: number;
  angle: number;
  speed: number;
  size: number;
  alpha: number;
  kind: "teal" | "copper" | "core";
  pulsePhase: number;
}

interface GalaxyStar {
  dist: number;
  angle: number;
  radialJitter: number;
  orbitSpeed: number;
  wobbleAmp: number;
  wobblePhase: number;
  depth: number;
  r: number;
  phase: number;
  twinkleSpeed: number;
  baseAlpha: number;
  kind: "teal" | "copper" | "star";
  hasHalo: boolean;
}

interface DeepStar {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  twinkleSpeed: number;
  alpha: number;
  depth: number;
}

function makeGlowSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = 128;
  off.height = 128;
  const octx = off.getContext("2d");
  if (!octx) return off;
  const grad = octx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.38)`);
  grad.addColorStop(0.35, `rgba(${r},${g},${b},0.14)`);
  grad.addColorStop(0.7, `rgba(${r},${g},${b},0.03)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  octx.fillStyle = grad;
  octx.fillRect(0, 0, 128, 128);
  return off;
}

export function StarfieldCanvas({
  scrollOffsetRef,
  className,
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const galaxyArmCount = 3;
    const tealNebula = makeGlowSprite(50, 159, 159);
    const copperNebula = makeGlowSprite(201, 126, 86);
    const coreNebula = makeGlowSprite(130, 195, 210);

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let starParallaxY = 0;
    let prevScroll = scrollOffsetRef.current;
    let galaxySpin = 0;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      pointerOffsetX =
        (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * -14;
      pointerOffsetY =
        (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -12;
    };

    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const starClusters: StarCluster[] = [];
    const clusterCount = 8;
    for (let c = 0; c < clusterCount; c += 1) {
      const cArm = c % galaxyArmCount;
      const cDist = 0.22 + (c / clusterCount) * 0.68;
      const cAngle =
        cArm * ((Math.PI * 2) / galaxyArmCount) +
        cDist * 3.4 +
        (Math.random() - 0.5) * 0.35;
      starClusters.push({
        dist: cDist,
        angle: cAngle,
        speed: 0.00055 / (0.24 + cDist * 0.85),
        kind: c % 2 === 0 ? "teal" : "copper",
      });
    }

    const nebularDust: NebularCloud[] = [];
    const dustCount = 56;
    for (let d = 0; d < dustCount; d += 1) {
      const dArm = d % galaxyArmCount;
      const dDist = Math.pow(Math.random(), 0.8) * 0.92;
      const dSpread = (Math.random() - 0.5) * (0.45 + dDist * 0.55);
      const dAngle =
        dArm * ((Math.PI * 2) / galaxyArmCount) + dDist * 3.4 + dSpread;
      const dKind = d % 5 === 0 ? "core" : d % 2 === 0 ? "teal" : "copper";
      nebularDust.push({
        dist: dDist,
        angle: dAngle,
        speed: 0.00042 / (0.22 + dDist * 0.88),
        size: 56 + Math.random() * 115 * (0.5 + dDist * 0.6),
        alpha: 0.055 + (1 - dDist) * 0.075,
        kind: dKind,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    const galaxyStars: GalaxyStar[] = [];
    const galaxyStarCount = 600;
    for (let i = 0; i < galaxyStarCount; i += 1) {
      const inCluster = i < 120;
      const clusterRef = inCluster ? starClusters[i % clusterCount] : null;
      const arm = i % galaxyArmCount;
      const dist =
        inCluster && clusterRef
          ? Math.max(0.05, clusterRef.dist + (Math.random() - 0.5) * 0.11)
          : Math.pow(Math.random(), 0.72) * 1.05;
      const scatter = (Math.random() - 0.5) * (0.32 + dist * 0.82);
      const angle =
        inCluster && clusterRef
          ? clusterRef.angle + (Math.random() - 0.5) * 0.24
          : arm * ((Math.PI * 2) / galaxyArmCount) + dist * 3.45 + scatter;

      const depth = Math.random() * 0.85 + 0.15;
      let kind: "teal" | "copper" | "star" =
        i % 9 === 0 ? "copper" : i % 6 === 0 ? "teal" : "star";
      if (inCluster && clusterRef && i % 3 === 0) {
        kind = clusterRef.kind;
      }

      galaxyStars.push({
        dist,
        angle,
        radialJitter: (Math.random() - 0.5) * 0.018,
        orbitSpeed: (0.00058 + Math.random() * 0.00022) / (0.2 + dist * 0.92),
        wobbleAmp: 0.004 + Math.random() * 0.01,
        wobblePhase: Math.random() * Math.PI * 2,
        depth,
        r: (Math.random() * 0.9 + 0.32) * (0.55 + depth * 0.75),
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.01 + Math.random() * 0.02,
        baseAlpha:
          kind === "star" ? 0.16 + depth * 0.34 : 0.22 + depth * 0.36,
        kind,
        hasHalo: i % 19 === 0 && depth > 0.65,
      });
    }

    const deepStars: DeepStar[] = [];
    const deepCount = 220;
    for (let k = 0; k < deepCount; k += 1) {
      const dDepth = Math.random() * 0.5 + 0.1;
      deepStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.45 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.00004,
        vy: (Math.random() - 0.5) * 0.00004,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.006 + Math.random() * 0.012,
        alpha: 0.12 + dDepth * 0.24,
        depth: dDepth,
      });
    }

    const deepBatches = Array.from({ length: 8 }, () => [] as number[]);
    const makeStarBatches = () =>
      Array.from({ length: 12 }, () => [] as number[]);
    const galaxyBatches = {
      copper: makeStarBatches(),
      teal: makeStarBatches(),
      star: makeStarBatches(),
    };
    const haloBatches = {
      copper: makeStarBatches(),
      teal: makeStarBatches(),
      star: makeStarBatches(),
    };

    const fillCircleBatch = (circles: number[], fillStyle: string) => {
      if (circles.length === 0) return;
      ctx.beginPath();
      for (let i = 0; i < circles.length; i += 3) {
        const x = circles[i];
        const y = circles[i + 1];
        const radius = circles[i + 2];
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = fillStyle;
      ctx.fill();
    };

    const project = (
      dist: number,
      angle: number,
      cx: number,
      cy: number,
      maxRadius: number,
      tiltCos: number,
      tiltSin: number,
      squash: number
    ) => {
      const r = dist * maxRadius;
      const gx = Math.cos(angle) * r;
      const gy = Math.sin(angle) * r * squash;
      return {
        x: cx + gx * tiltCos - gy * tiltSin,
        y: cy + gx * tiltSin + gy * tiltCos,
      };
    };

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const currentScroll = scrollOffsetRef.current;
      const scrollDelta = currentScroll - prevScroll;
      prevScroll = currentScroll;
      starParallaxY = starParallaxY * 0.86 - scrollDelta * 34;

      const cx = w * 0.44 + pointerOffsetX * 0.7;
      const cy = h * 0.5 + pointerOffsetY * 0.7 - (currentScroll - 1.5) * 14;
      const maxRadius = Math.max(w, h) * 0.62;
      const tiltAngle = -0.34;
      const tiltCos = Math.cos(tiltAngle);
      const tiltSin = Math.sin(tiltAngle);
      const squash = 0.54;

      if (!reducedMotion) {
        galaxySpin += 0.00018;
      }

      for (const batch of deepBatches) batch.length = 0;
      for (let k = 0; k < deepStars.length; k += 1) {
        const ds = deepStars[k];
        if (!reducedMotion) {
          ds.x = (ds.x + ds.vx + 1) % 1;
          ds.y = (ds.y + ds.vy + 1) % 1;
          ds.phase += ds.twinkleSpeed;
        }
        const dx = ds.x * w + pointerOffsetX * ds.depth * 0.5;
        const dy =
          ((ds.y * h + starParallaxY * ds.depth * 0.08 + h) % h) +
          pointerOffsetY * ds.depth * 0.5;
        const dAlpha =
          ds.alpha *
          (reducedMotion ? 0.85 : 0.68 + 0.32 * Math.sin(ds.phase));
        const bucket = Math.min(7, Math.max(1, Math.round(dAlpha * 20)));
        deepBatches[bucket].push(dx, dy, ds.r);
      }

      for (let bucket = 1; bucket < deepBatches.length; bucket += 1) {
        fillCircleBatch(
          deepBatches[bucket],
          `rgba(233, 242, 249, ${(bucket / 20).toFixed(2)})`
        );
      }

      for (let d = 0; d < nebularDust.length; d += 1) {
        const nd = nebularDust[d];
        if (!reducedMotion) {
          nd.angle += nd.speed;
          nd.pulsePhase += 0.007;
        }
        const pos = project(
          nd.dist,
          nd.angle + galaxySpin,
          cx,
          cy,
          maxRadius,
          tiltCos,
          tiltSin,
          squash
        );
        const nAlpha =
          nd.alpha *
          (reducedMotion ? 0.9 : 0.85 + 0.15 * Math.sin(nd.pulsePhase));
        const sprite =
          nd.kind === "copper"
            ? copperNebula
            : nd.kind === "core"
              ? coreNebula
              : tealNebula;
        ctx.globalAlpha = nAlpha;
        ctx.drawImage(
          sprite,
          pos.x - nd.size * 0.5,
          pos.y - nd.size * 0.5,
          nd.size,
          nd.size
        );
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        for (let c = 0; c < starClusters.length; c += 1) {
          starClusters[c].angle += starClusters[c].speed;
        }
      }

      for (const kind of ["copper", "teal", "star"] as const) {
        for (let bucket = 0; bucket < 12; bucket += 1) {
          galaxyBatches[kind][bucket].length = 0;
          haloBatches[kind][bucket].length = 0;
        }
      }

      for (let j = 0; j < galaxyStars.length; j += 1) {
        const s = galaxyStars[j];
        if (!reducedMotion) {
          s.angle += s.orbitSpeed;
          s.wobblePhase += 0.012;
          s.phase += s.twinkleSpeed;
        }

        const radialOffset = reducedMotion
          ? 0
          : Math.sin(s.wobblePhase) * s.wobbleAmp;
        const pos = project(
          Math.max(0.02, s.dist + s.radialJitter + radialOffset),
          s.angle + galaxySpin,
          cx,
          cy,
          maxRadius,
          tiltCos,
          tiltSin,
          squash
        );

        const px = pos.x + pointerOffsetX * s.depth * 0.55;
        const py = pos.y + pointerOffsetY * s.depth * 0.55;
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;

        const twinkle = reducedMotion
          ? 0.9
          : 0.65 + 0.35 * Math.sin(s.phase);
        const alpha = s.baseAlpha * twinkle;
        const bucket = Math.min(11, Math.max(1, Math.round(alpha * 18)));
        galaxyBatches[s.kind][bucket].push(px, py, s.r);

        if (s.hasHalo) {
          haloBatches[s.kind][bucket].push(px, py, s.r * 3.4);
        }
      }

      const palettes = {
        copper: [232, 152, 110],
        teal: [83, 187, 186],
        star: [233, 242, 249],
      } as const;

      for (const kind of ["copper", "teal", "star"] as const) {
        const [r, g, b] = palettes[kind];
        for (let bucket = 1; bucket < 12; bucket += 1) {
          fillCircleBatch(
            galaxyBatches[kind][bucket],
            `rgba(${r}, ${g}, ${b}, ${(bucket / 18).toFixed(2)})`
          );
          if (kind === "star") {
            fillCircleBatch(
              haloBatches[kind][bucket],
              `rgba(${r}, ${g}, ${b}, ${(bucket / 150).toFixed(3)})`
            );
          } else if (kind === "copper") {
            fillCircleBatch(
              haloBatches[kind][bucket],
              `rgba(201, 126, 86, ${(bucket / 100).toFixed(3)})`
            );
          } else {
            fillCircleBatch(
              haloBatches[kind][bucket],
              `rgba(50, 159, 159, ${(bucket / 100).toFixed(3)})`
            );
          }
        }
      }
    };

    const loop = () => {
      draw();
      rafId = window.requestAnimationFrame(loop);
    };

    if (reducedMotion) {
      draw();
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [scrollOffsetRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
    />
  );
}
