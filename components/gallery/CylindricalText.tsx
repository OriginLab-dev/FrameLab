"use client";

import type { MutableRefObject } from "react";
import type { Experience } from "@/data/experiences";
import styles from "./CylindricalText.module.css";

export interface CylinderItemRefs {
  meta: HTMLSpanElement | null;
  title: HTMLElement | null;
  desc: HTMLParagraphElement | null;
}

interface CylindricalTextProps {
  experiences: Experience[];
  activeIndex: number;
  itemRefs: MutableRefObject<CylinderItemRefs[]>;
}

export function CylindricalText({
  experiences,
  activeIndex,
  itemRefs,
}: CylindricalTextProps) {
  const ensureSlot = (idx: number): CylinderItemRefs => {
    if (!itemRefs.current[idx]) {
      itemRefs.current[idx] = { meta: null, title: null, desc: null };
    }
    return itemRefs.current[idx];
  };

  return (
    <div className={styles.cylinder} aria-live="polite">
      {/* Category & index cylinder */}
      <div className={`${styles.slot} ${styles.metaSlot}`}>
        {experiences.map((exp, idx) => {
          const isActive = idx === activeIndex;
          return (
            <span
              key={`meta-${exp.slug}`}
              ref={(el) => {
                ensureSlot(idx).meta = el;
              }}
              aria-hidden={!isActive}
              className={`${styles.face} ${styles.faceMeta} ${
                isActive ? styles.faceActive : ""
              }`}
              style={
                idx === 0
                  ? { opacity: 1 }
                  : { opacity: 0, transform: "rotateX(-62deg) translateY(12px)" }
              }
            >
              {exp.number} / {exp.categoryLabel} / FRAMELAB
            </span>
          );
        })}
      </div>

      {/* Title cylinder */}
      <div className={`${styles.slot} ${styles.titleSlot}`}>
        {experiences.map((exp, idx) => {
          const isActive = idx === activeIndex;
          return (
            <h1
              key={`title-${exp.slug}`}
              ref={(el) => {
                ensureSlot(idx).title = el;
              }}
              aria-hidden={!isActive}
              className={`${styles.face} ${styles.faceTitle} ${
                isActive ? styles.faceActive : ""
              }`}
              style={
                idx === 0
                  ? { opacity: 1 }
                  : { opacity: 0, transform: "rotateX(-68deg) translateY(22px)" }
              }
            >
              {exp.title}
            </h1>
          );
        })}
      </div>

      {/* Description cylinder */}
      <div className={`${styles.slot} ${styles.descSlot}`}>
        {experiences.map((exp, idx) => {
          const isActive = idx === activeIndex;
          return (
            <p
              key={`desc-${exp.slug}`}
              ref={(el) => {
                ensureSlot(idx).desc = el;
              }}
              aria-hidden={!isActive}
              className={`${styles.face} ${styles.faceDesc} ${
                isActive ? styles.faceActive : ""
              }`}
              style={
                idx === 0
                  ? { opacity: 1 }
                  : { opacity: 0, transform: "rotateX(-60deg) translateY(16px)" }
              }
            >
              {exp.description}
            </p>
          );
        })}
      </div>
    </div>
  );
}
