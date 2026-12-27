"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Experience } from "@/data/experiences";
import { CylindricalText, type CylinderItemRefs } from "./CylindricalText";
import { LoadingOverlay } from "./LoadingOverlay";
import { SiteHeader } from "./SiteHeader";
import { StarfieldCanvas } from "./StarfieldCanvas";
import styles from "./GalleryStage.module.css";

const ACTIVE_INDEX_KEY = "framelab_active_index";
const DESKTOP_BREAKPOINT = 1024;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Shortest signed distance from `current` to `target` around a circle of length `count`. */
function wrapDiff(target: number, current: number, count: number): number {
  let diff = mod(target - current, count);
  if (diff > count / 2) diff -= count;
  return diff;
}

/** Staggered eased progress inside each integer transition while resting flat at integers. */
function staggerProgress(p: number, lead: number, span: number): number {
  const base = Math.floor(p);
  const frac = p - base;
  const t = Math.max(0, Math.min(1, (frac - lead) / span));
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return base + eased;
}

function applyCylinderFace(
  el: HTMLElement | null,
  diff: number,
  maxAngle: number,
  maxY: number,
  instant: boolean
) {
  if (!el) return;
  const absDiff = Math.abs(diff);

  if (instant) {
    el.style.opacity = absDiff < 0.01 ? "1" : "0";
    el.style.transform = "none";
    return;
  }

  if (absDiff >= 0.96) {
    el.style.opacity = "0";
    el.style.transform =
      diff < 0
        ? `rotateX(${maxAngle}deg) translateY(${-maxY}px)`
        : `rotateX(${-maxAngle}deg) translateY(${maxY}px)`;
    return;
  }

  let opacity = 1;
  if (diff < 0) {
    // Outgoing face rolling upward and away
    opacity = Math.max(0, 1 - Math.pow(Math.min(1, absDiff / 0.56), 1.45));
  } else if (diff > 0) {
    // Incoming face rolling upward from below (or downward from above when reversing)
    opacity = absDiff > 0.64 ? 0 : Math.pow(1 - absDiff / 0.64, 1.35);
  }

  el.style.opacity = opacity.toFixed(3);
  const clamped = Math.max(-1, Math.min(1, -diff));
  const rotateX = clamped * maxAngle;
  const translateY = -clamped * maxY;
  el.style.transform = `rotateX(${rotateX.toFixed(
    2
  )}deg) translateY(${translateY.toFixed(2)}px)`;
}

interface GalleryStageProps {
  experiences: Experience[];
}

export function GalleryStage({ experiences }: GalleryStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = experiences.length;

  const connectorRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const cardTiltRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tiltStatesRef = useRef<
    Array<{ rx: number; ry: number; s: number; trx: number; try: number; ts: number }>
  >([]);
  const cylinderItemRefs = useRef<CylinderItemRefs[]>([]);

  // Unbounded real-number progress for desktop/laptop infinite looping —
  // zero wrap boundaries, zero jumps, zero rewind ever.
  const targetPRef = useRef(0);
  const visualPRef = useRef(0);
  const velocityRef = useRef(0);
  const starOffsetRef = useRef(0);
  const lastVisualPRef = useRef(0);
  const activeIndexRef = useRef(0);
  const isDiscreteStepRef = useRef(false);
  const snapTimerRef = useRef<number | null>(null);
  const lastWheelTimeRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: 0,
    y: 0,
    inside: false,
  });

  const imageUrls = useMemo(
    () => experiences.map((exp) => exp.previewImage),
    [experiences]
  );

  const commitActiveIndex = useCallback((nextIndex: number) => {
    if (nextIndex === activeIndexRef.current) return;
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    try {
      sessionStorage.setItem(ACTIVE_INDEX_KEY, String(nextIndex));
    } catch {
      // ignore storage errors
    }
  }, []);

  const renderScene = useCallback(
    (p: number, isInstant: boolean) => {
      if (count === 0) return;

      const isDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;
      const offsetY = isDesktop ? 210 : Math.max(255, window.innerHeight * 0.42);
      const nearestIndex = mod(Math.round(p), count);

      if (!isInstant) {
        const circularDelta = wrapDiff(p, lastVisualPRef.current, count);
        starOffsetRef.current += circularDelta;
      }
      lastVisualPRef.current = p;

      // 1. Infinite circular 3D card stack
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const diff = wrapDiff(idx, p, count);
        const absDiff = Math.abs(diff);
        const isActive = idx === nearestIndex && absDiff < 0.42;

        card.classList.toggle(styles.cardActive, isActive);

        const easedDepth = Math.min(absDiff, 2.2);
        const tyPx = diff * offsetY;
        const tzPx = -Math.pow(easedDepth, 1.08) * (isDesktop ? 135 : 95);
        const scale = Math.max(
          isDesktop ? 0.7 : 0.84,
          1 - easedDepth * (isDesktop ? 0.115 : 0.085)
        );
        const rotX = Math.max(
          -20,
          Math.min(20, -Math.tanh(diff * 1.1) * (isDesktop ? 19 : 14))
        );
        const opacity = isDesktop
          ? Math.max(
              0,
              1 - Math.min(absDiff, 1) * 0.34 - Math.max(0, absDiff - 1) * 0.66
            )
          : Math.max(0, 1 - Math.pow(absDiff, 1.1) * 1.45);
        const zIdx = 20 - Math.round(absDiff * 2);

        card.style.zIndex = String(zIdx);
        card.style.pointerEvents = absDiff <= 1.1 ? "auto" : "none";
        card.style.transform = `translate3d(0, calc(-50% + ${tyPx.toFixed(
          2
        )}px), ${tzPx.toFixed(2)}px) rotateX(${rotX.toFixed(
          2
        )}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
      });

      // 2. Staggered 3D cylindrical text on desktop/laptop; clean instant swap on mobile
      const pMeta = isInstant ? p : staggerProgress(p, 0.0, 0.86);
      const pTitle = isInstant ? p : staggerProgress(p, 0.06, 0.86);
      const pDesc = isInstant ? p : staggerProgress(p, 0.12, 0.86);

      for (let idx = 0; idx < count; idx += 1) {
        const refs = cylinderItemRefs.current[idx];
        if (!refs) continue;
        applyCylinderFace(
          refs.meta,
          wrapDiff(idx, pMeta, count),
          62,
          12,
          isInstant
        );
        applyCylinderFace(
          refs.title,
          wrapDiff(idx, pTitle, count),
          68,
          22,
          isInstant
        );
        applyCylinderFace(
          refs.desc,
          wrapDiff(idx, pDesc, count),
          60,
          16,
          isInstant
        );
      }

      // 3. Connecting hairline pulse on animated desktop transitions
      if (connectorRef.current) {
        if (isInstant) {
          connectorRef.current.style.transform = "scaleX(1)";
          connectorRef.current.style.opacity = "1";
        } else {
          const frac = p - Math.floor(p);
          const midPulse = Math.sin(frac * Math.PI);
          const scaleX = 1 - midPulse * 0.42;
          const opacity = 1 - midPulse * 0.48;
          connectorRef.current.style.transform = `scaleX(${scaleX.toFixed(3)})`;
          connectorRef.current.style.opacity = opacity.toFixed(3);
        }
      }

      if (!isDiscreteStepRef.current) {
        commitActiveIndex(nearestIndex);
      }
    },
    [commitActiveIndex, count]
  );

  const goByOffset = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      const base = isDiscreteStepRef.current
        ? Math.round(targetPRef.current)
        : Math.round(visualPRef.current);
      const nextTarget = base + delta;
      const nextIndex = mod(nextTarget, count);
      targetPRef.current = nextTarget;
      isDiscreteStepRef.current = true;
      commitActiveIndex(nextIndex);

      const isMobile = window.innerWidth < DESKTOP_BREAKPOINT;
      // Desktop & laptop: smooth infinite scrolling animation (unless reduced motion).
      // Mobile: no scrolling animation — instant clean switch via Up/Down buttons.
      if (isMobile || reducedMotion) {
        visualPRef.current = nextTarget;
        velocityRef.current = 0;
        renderScene(nextTarget, true);
        isDiscreteStepRef.current = false;
      }
    },
    [commitActiveIndex, count, reducedMotion, renderScene]
  );

  const stepProject = useCallback(
    (delta: number) => {
      goByOffset(delta);
    },
    [goByOffset]
  );

  const selectProject = useCallback(
    (index: number) => {
      if (count <= 1) return;
      const current = Math.round(targetPRef.current);
      const diff = wrapDiff(index, mod(current, count), count);
      if (diff !== 0) {
        goByOffset(diff);
      }
    },
    [count, goByOffset]
  );

  // Lock viewport on all devices so nothing on the page ever scrolls
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  // Track reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener("change", onMqChange);
    return () => mq.removeEventListener("change", onMqChange);
  }, []);

  const getTiltState = useCallback((idx: number) => {
    if (!tiltStatesRef.current[idx]) {
      tiltStatesRef.current[idx] = { rx: 0, ry: 0, s: 1, trx: 0, try: 0, ts: 1 };
    }
    return tiltStatesRef.current[idx];
  }, []);

  const clearCardHover = useCallback(
    (idx: number) => {
      const card = cardRefs.current[idx];
      if (card) {
        const inner = card.querySelector<HTMLElement>("[data-card-inner]");
        if (inner) {
          inner.style.setProperty("--spot-opacity", "0");
        }
      }
      const st = getTiltState(idx);
      st.trx = 0;
      st.try = 0;
      st.ts = 1;
    },
    [getTiltState]
  );

  const applyCardHoverAtPoint = useCallback(
    (px: number, py: number, enableTilt: boolean) => {
      // Pick the topmost visible card whose stationary rect contains (px, py)
      let hitIdx = -1;
      let hitZ = -Infinity;
      let hitRect: DOMRect | null = null;

      for (let i = 0; i < count; i += 1) {
        const card = cardRefs.current[i];
        if (!card || card.style.pointerEvents === "none") continue;
        const opacity = parseFloat(card.style.opacity || "1");
        if (opacity < 0.08) continue;
        const rect = card.getBoundingClientRect();
        if (
          px >= rect.left &&
          px <= rect.right &&
          py >= rect.top &&
          py <= rect.bottom
        ) {
          const z = parseFloat(card.style.zIndex || "0");
          if (z > hitZ) {
            hitZ = z;
            hitIdx = i;
            hitRect = rect;
          }
        }
      }

      for (let i = 0; i < count; i += 1) {
        if (i !== hitIdx || !hitRect) {
          clearCardHover(i);
          continue;
        }
        const card = cardRefs.current[i];
        if (!card) continue;
        const x = px - hitRect.left;
        const y = py - hitRect.top;
        const inner = card.querySelector<HTMLElement>("[data-card-inner]");
        if (inner) {
          inner.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
          inner.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
          inner.style.setProperty("--spot-opacity", "1");
        }
        if (enableTilt) {
          const nx = Math.max(
            -0.5,
            Math.min(0.5, x / Math.max(hitRect.width, 1) - 0.5)
          );
          const ny = Math.max(
            -0.5,
            Math.min(0.5, y / Math.max(hitRect.height, 1) - 0.5)
          );
          const st = getTiltState(i);
          st.trx = -ny * 11;
          st.try = nx * 13;
          st.ts = i === activeIndexRef.current ? 1.02 : 1.01;
        }
      }
    },
    [clearCardHover, count, getTiltState]
  );

  // Desktop/laptop: smooth infinite wheel/trackpad/key/button animation via GSAP ticker spring.
  // Mobile: scrolling animation turned off — instant switching via Up/Down buttons.
  useEffect(() => {
    let initialIndex = 0;
    try {
      const saved = sessionStorage.getItem(ACTIVE_INDEX_KEY);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed < count) {
          initialIndex = parsed;
        }
      }
    } catch {
      initialIndex = 0;
    }

    targetPRef.current = initialIndex;
    visualPRef.current = initialIndex;
    lastVisualPRef.current = initialIndex;
    velocityRef.current = 0;
    activeIndexRef.current = initialIndex;
    setActiveIndex(initialIndex);
    renderScene(initialIndex, true);

    const tickDesktopSpring = (_time: number, deltaMs: number) => {
      if (reducedMotion || window.innerWidth < DESKTOP_BREAKPOINT) return;

      const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
      const x = visualPRef.current;
      const target = targetPRef.current;
      const v = velocityRef.current;
      const displacement = x - target;

      if (Math.abs(displacement) > 0.0004 || Math.abs(v) > 0.0004) {
        // Velvety near-critically damped spring — identical at 60/120/144Hz
        const omega = isDiscreteStepRef.current ? 7.8 : 11.0;
        const damping = isDiscreteStepRef.current ? 0.96 : 0.98;
        const substeps = 2;
        const h = dt / substeps;
        let pos = x;
        let vel = v;

        for (let i = 0; i < substeps; i += 1) {
          const force =
            -omega * omega * (pos - target) - 2 * damping * omega * vel;
          vel += force * h;
          pos += vel * h;
        }

        visualPRef.current = pos;
        velocityRef.current = vel;
        renderScene(pos, false);

        // Automatically re-detect whichever card is now under the stationary cursor while scrolling
        if (lastPointerRef.current.inside) {
          applyCardHoverAtPoint(
            lastPointerRef.current.x,
            lastPointerRef.current.y,
            true
          );
        }
      } else if (x !== target || v !== 0) {
        visualPRef.current = target;
        velocityRef.current = 0;
        renderScene(target, false);
        isDiscreteStepRef.current = false;

        if (lastPointerRef.current.inside) {
          applyCardHoverAtPoint(
            lastPointerRef.current.x,
            lastPointerRef.current.y,
            true
          );
        }
      }

      // Smooth damped pointer tilt on the INNER .cardTilt layer (frame-rate independent)
      const tiltEase = 1 - Math.exp(-dt * 12);
      for (let i = 0; i < count; i += 1) {
        const tiltEl = cardTiltRefs.current[i];
        const st = tiltStatesRef.current[i];
        if (!tiltEl || !st) continue;
        const drx = st.trx - st.rx;
        const dry = st.try - st.ry;
        const ds = st.ts - st.s;
        if (
          Math.abs(drx) > 0.01 ||
          Math.abs(dry) > 0.01 ||
          Math.abs(ds) > 0.0005
        ) {
          st.rx += drx * tiltEase;
          st.ry += dry * tiltEase;
          st.s += ds * tiltEase;
          tiltEl.style.transform = `perspective(1200px) rotateX(${st.rx.toFixed(
            2
          )}deg) rotateY(${st.ry.toFixed(2)}deg) scale(${st.s.toFixed(4)})`;
        } else if (st.rx !== st.trx || st.ry !== st.try || st.s !== st.ts) {
          st.rx = st.trx;
          st.ry = st.try;
          st.s = st.ts;
          tiltEl.style.transform =
            st.trx === 0 && st.try === 0 && st.ts === 1
              ? ""
              : `perspective(1200px) rotateX(${st.rx.toFixed(
                  2
                )}deg) rotateY(${st.ry.toFixed(2)}deg) scale(${st.s.toFixed(4)})`;
        }
      }
    };

    gsap.ticker.add(tickDesktopSpring);

    const scheduleSnap = () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      snapTimerRef.current = window.setTimeout(() => {
        const snapped = Math.round(targetPRef.current);
        targetPRef.current = snapped;
        isDiscreteStepRef.current = true;
        commitActiveIndex(mod(snapped, count));
      }, 140);
    };

    const onWheel = (e: WheelEvent) => {
      // Only handle scroll animation on desktop & laptop
      if (window.innerWidth < DESKTOP_BREAKPOINT) return;
      e.preventDefault();

      const rawDelta = e.deltaY;
      if (rawDelta === 0) return;

      const now = performance.now();
      const gap = now - lastWheelTimeRef.current;
      lastWheelTimeRef.current = now;

      const normalizedDelta =
        e.deltaMode === 1
          ? rawDelta * 32
          : e.deltaMode === 2
            ? rawDelta * window.innerHeight
            : rawDelta;

      if (reducedMotion) {
        if (Math.abs(normalizedDelta) >= 24 && gap > 140) {
          stepProject(normalizedDelta > 0 ? 1 : -1);
        }
        return;
      }

      const isDiscreteWheel =
        e.deltaMode !== 0 ||
        Math.abs(normalizedDelta) >= 95 ||
        (Math.abs(normalizedDelta) >= 50 && gap > 65);

      if (isDiscreteWheel) {
        if (snapTimerRef.current !== null) {
          window.clearTimeout(snapTimerRef.current);
          snapTimerRef.current = null;
        }
        stepProject(normalizedDelta > 0 ? 1 : -1);
      } else {
        // Continuous trackpad scrub — unbounded, infinitely smooth
        isDiscreteStepRef.current = false;
        targetPRef.current += normalizedDelta * 0.0028;
        scheduleSnap();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        stepProject(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        stepProject(-1);
      }
    };

    const onResize = () => {
      if (window.innerWidth < DESKTOP_BREAKPOINT) {
        const snapped = activeIndexRef.current;
        targetPRef.current = snapped;
        visualPRef.current = snapped;
        velocityRef.current = 0;
        tiltStatesRef.current.forEach((st, idx) => {
          st.rx = st.ry = st.trx = st.try = 0;
          st.s = st.ts = 1;
          const el = cardTiltRefs.current[idx];
          if (el) el.style.transform = "";
        });
        renderScene(snapped, true);
      } else {
        renderScene(visualPRef.current, reducedMotion);
      }
    };

    const onGlobalPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lastPointerRef.current.x = e.clientX;
      lastPointerRef.current.y = e.clientY;
      lastPointerRef.current.inside = true;
    };

    const onDocumentPointerLeave = () => {
      lastPointerRef.current.inside = false;
      for (let i = 0; i < count; i += 1) {
        clearCardHover(i);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onGlobalPointerMove, {
      passive: true,
    });
    document.addEventListener("mouseleave", onDocumentPointerLeave);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      gsap.ticker.remove(tickDesktopSpring);
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onGlobalPointerMove);
      document.removeEventListener("mouseleave", onDocumentPointerLeave);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [
    applyCardHoverAtPoint,
    clearCardHover,
    commitActiveIndex,
    count,
    reducedMotion,
    renderScene,
    stepProject,
  ]);

  const handleCardPointerMove = (
    idx: number,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    lastPointerRef.current.x = e.clientX;
    lastPointerRef.current.y = e.clientY;
    lastPointerRef.current.inside = true;
    const enableTilt = !reducedMotion && window.innerWidth >= DESKTOP_BREAKPOINT;
    applyCardHoverAtPoint(e.clientX, e.clientY, enableTilt);
    void idx;
  };

  const handleCardPointerLeave = (idx: number) => {
    clearCardHover(idx);
  };

  const activeExperience = experiences[activeIndex] ?? experiences[0];
  const totalCountLabel = count < 10 ? `0${count}` : String(count);

  return (
    <>
      <LoadingOverlay imageUrls={imageUrls} />

      <div className={styles.shell}>
        {/* Shifting atmospheric petrol radial gradient */}
        <div
          aria-hidden="true"
          className={styles.atmosphere}
          style={{ background: activeExperience.atmosphere }}
        />

        {/* Swirling spiral galaxy starfield */}
        <StarfieldCanvas
          scrollOffsetRef={starOffsetRef}
          className={styles.particles}
        />

        {/* Subtle orbital contour lines */}
        <svg
          aria-hidden="true"
          className={styles.orbitalRings}
          viewBox="0 0 780 780"
          fill="none"
        >
          <circle
            cx="390"
            cy="390"
            r="240"
            stroke="#329F9F"
            strokeWidth="0.75"
            strokeDasharray="4 8"
          />
          <circle
            cx="390"
            cy="390"
            r="320"
            stroke="#C97E56"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <ellipse
            cx="390"
            cy="390"
            rx="370"
            ry="180"
            transform="rotate(-18 390 390)"
            stroke="#53BBBA"
            strokeWidth="0.6"
            strokeOpacity="0.45"
          />
        </svg>

        <SiteHeader activeRoute="gallery" />

        <main className={styles.main}>
          <div className={styles.grid}>
            {/* Left-of-center vertical 3D floating card stack */}
            <section
              aria-label="Interactive 3D project gallery"
              className={styles.stageColumn}
            >
              <div className={styles.stage}>
                {experiences.map((exp, idx) => (
                  <article
                    key={exp.slug}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className={`${styles.card} ${
                      idx === activeIndex ? styles.cardActive : ""
                    }`}
                    onPointerMove={(e) => handleCardPointerMove(idx, e)}
                    onPointerLeave={() => handleCardPointerLeave(idx)}
                  >
                    <Link
                      href={`/experiences/${exp.slug}`}
                      aria-label={`Open ${exp.number} ${exp.title} — ${exp.categoryLabel}`}
                      className={styles.cardLink}
                    >
                      <div
                        ref={(el) => {
                          cardTiltRefs.current[idx] = el;
                        }}
                        className={styles.cardTilt}
                      >
                        <div className={styles.cardMetallicBorder}>
                          <div className={styles.cardInner} data-card-inner>
                            <div
                              className={styles.cardSpotlight}
                              aria-hidden="true"
                            />
                            <div
                              className={styles.cardSpotlightRim}
                              aria-hidden="true"
                            />
                            <div
                              className={styles.cardReflection}
                              aria-hidden="true"
                            />

                            <div className={styles.cardTopBar}>
                              <div className={styles.cardIndexGroup}>
                                <span className={styles.cardNumber}>
                                  {exp.number}
                                </span>
                                <span className={styles.cardLab}>FRAMELAB</span>
                              </div>
                              <span className={styles.cardCategory}>
                                {exp.categoryLabel}
                              </span>
                            </div>

                            <div className={styles.cardMedia}>
                              <Image
                                src={exp.previewImage}
                                alt={`${exp.title} preview artwork`}
                                fill
                                sizes="(max-width: 1023px) 92vw, 512px"
                                priority={idx < 2}
                                className={styles.cardArtwork}
                              />
                            </div>

                            <div className={styles.cardBottomBar}>
                              <span className={styles.cardTitle}>
                                {exp.title}
                              </span>
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                                className={styles.cardArrow}
                              >
                                <path
                                  d="M7 17L17 7M17 7H9M17 7V15"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </section>

            {/* Subtle horizontal connecting line (desktop) */}
            <div className={styles.connectorColumn} aria-hidden="true">
              <div ref={connectorRef} className={styles.connectorLine} />
            </div>

            {/* Right-side project details */}
            <section className={styles.infoColumn}>
              <CylindricalText
                experiences={experiences}
                activeIndex={activeIndex}
                itemRefs={cylinderItemRefs}
              />

              <div className={styles.actionsRow}>
                <Link
                  href={`/experiences/${activeExperience.slug}`}
                  className={styles.openButton}
                >
                  <span>Open experience</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className={styles.openButtonArrow}
                  >
                    <path
                      d="M5 12H19M19 12L13 6M19 12L13 18"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>

                <div
                  className={styles.stepGroup}
                  role="group"
                  aria-label="Browse projects"
                >
                  <button
                    type="button"
                    aria-label="Previous project"
                    onClick={() => stepProject(-1)}
                    className={styles.stepButton}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M18 15L12 9L6 15"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    onClick={() => stepProject(1)}
                    className={styles.stepButton}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 9L12 15L18 9"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>

        {/* Bottom HUD bar */}
        <footer className={styles.footer}>
          <div className={styles.scrollHint}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={styles.scrollHintIcon}
            >
              <path
                d="M12 4V20M12 4L8 8M12 4L16 8M12 20L8 16M12 20L16 16"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className={styles.scrollHintText}>
              <span className={styles.hintDesktop}>Scroll to browse</span>
              <span className={styles.hintMobile}>
                Tap up &amp; down to browse
              </span>
            </span>
          </div>

          <div className={styles.progressCluster}>
            <div className={styles.dots} role="tablist" aria-label="Projects">
              {experiences.map((exp, idx) => (
                <button
                  key={exp.slug}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Go to ${exp.title}`}
                  onClick={() => selectProject(idx)}
                  className={`${styles.dot} ${
                    idx === activeIndex ? styles.dotActive : ""
                  }`}
                />
              ))}
            </div>
            <span className={styles.positionCounter}>
              {activeExperience.number} / {totalCountLabel}
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}

