"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FrameLabLogo } from "@/components/gallery/FrameLabLogo";
import { SiteHeader } from "@/components/gallery/SiteHeader";
import { StarfieldCanvas } from "@/components/gallery/StarfieldCanvas";
import { AboutSpotlightCard } from "./AboutSpotlightCard";
import styles from "./AboutPage.module.css";

const CONTACT_EMAIL = "pd743701@gmail.com";

const CAPABILITIES = [
  {
    title: "Cinematic web design",
    description:
      "Asymmetric editorial layouts, commanding typography, and paced storytelling built for memorability.",
    accent: "copper" as const,
    icon: (
      <svg
        className={styles.previewGraphic}
        width="112"
        height="80"
        viewBox="0 0 112 80"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="12"
          width="64"
          height="44"
          rx="4"
          stroke="#E8986E"
          strokeWidth="1.4"
        />
        <rect
          x="38"
          y="24"
          width="64"
          height="44"
          rx="4"
          stroke="#53BBBA"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        <line
          x1="20"
          y1="26"
          x2="54"
          y2="26"
          stroke="#E9F2F9"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    title: "Interactive 3D & shaders",
    description:
      "Custom WebGL surfaces, physical lighting, and pointer-reactive environments that run smoothly in the browser.",
    accent: "teal" as const,
    icon: (
      <svg
        className={styles.previewGraphic}
        width="112"
        height="80"
        viewBox="0 0 112 80"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="56,10 86,27 86,53 56,70 26,53 26,27"
          stroke="#53BBBA"
          strokeWidth="1.4"
        />
        <polygon
          points="56,22 74,32 74,48 56,58 38,48 38,32"
          stroke="#E8986E"
          strokeWidth="1.2"
        />
        <line
          x1="56"
          y1="10"
          x2="56"
          y2="70"
          stroke="#E9F2F9"
          strokeOpacity="0.25"
          strokeWidth="1"
        />
      </svg>
    ),
  },
  {
    title: "Motion & interaction",
    description:
      "Choreographed transitions and tactile feedback that guide attention without ever slowing the user down.",
    accent: "copper" as const,
    icon: (
      <svg
        className={styles.previewGraphic}
        width="112"
        height="80"
        viewBox="0 0 112 80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 52 C32 18, 52 64, 72 30 C84 14, 94 42, 102 26"
          stroke="#E8986E"
          strokeWidth="1.6"
        />
        <circle cx="38" cy="36" r="4" fill="#53BBBA" />
        <circle cx="72" cy="30" r="4" fill="#E8986E" />
      </svg>
    ),
  },
];

const PROCESS_STEPS = [
  {
    label: "01 — Discover",
    tone: "copper" as const,
    description:
      "Align on product goals, audience, narrative arc, and visual territory.",
  },
  {
    label: "02 — Architect",
    tone: "teal" as const,
    description:
      "Establish the grid, typographic hierarchy, material palette, and motion language.",
  },
  {
    label: "03 — Engineer",
    tone: "copper" as const,
    description:
      "Build responsive interfaces, real-time 3D scenes, and accessible interactions.",
  },
  {
    label: "04 — Polish",
    tone: "teal" as const,
    description:
      "Tune timing curves, contrast, and performance across every viewport.",
  },
];

const GUIDANCE_AREAS = [
  {
    number: "01",
    title: "Creative direction",
    description: "Guidance on visual concepts, composition, and website style.",
    tone: "copper" as const,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={styles.iconCopper}
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="9" cy="10" r="1.2" fill="currentColor" />
        <circle cx="14.5" cy="9" r="1.2" fill="currentColor" />
        <circle cx="15" cy="14" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Motion and interaction",
    description:
      "Advice on scroll animations, transitions, and interactive elements.",
    tone: "teal" as const,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={styles.iconTeal}
      >
        <path
          d="M4 16C7 9 11 19 14 11C16 6 18 14 20 8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Web design guidance",
    description:
      "Help planning responsive layouts and immersive digital experiences.",
    tone: "copper" as const,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={styles.iconCopper}
      >
        <rect
          x="3"
          y="5"
          width="13"
          height="10"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="15"
          y="9"
          width="6"
          height="10"
          rx="1.2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
];

function SectionDivider() {
  return (
    <div className={styles.sectionDivider} data-divider aria-hidden="true">
      <span className={styles.sectionDividerGlow} data-divider-glow />
    </div>
  );
}

export function AboutPageClient() {
  const pageRef = useRef<HTMLDivElement>(null);
  const starOffsetRef = useRef(0);
  const [copied, setCopied] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let scrollAccumulator = 0;
    let ticking = false;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;

      if (currentScrollY < 72) {
        setHeaderHidden(false);
        scrollAccumulator = 0;
      } else {
        scrollAccumulator += scrollDelta;

        if (scrollAccumulator > 12) {
          setHeaderHidden(true);
          scrollAccumulator = 0;
        } else if (scrollAccumulator < -12) {
          setHeaderHidden(false);
          scrollAccumulator = 0;
        }
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CONTACT_EMAIL).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let mm: gsap.MatchMedia | null = null;

    try {
      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia(root);

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isMobile: "(max-width: 1023px)",
        },
        (context) => {
          const { isDesktop } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
          };

          // 1. Heading animation — blur-to-sharp, 35px upward, 120ms stagger, 1s power3.out
          gsap.utils.toArray<HTMLElement>("[data-heading-reveal]").forEach((heading) => {
            const lines = heading.querySelectorAll<HTMLElement>("[data-heading-line]");
            const targets = lines.length ? lines : [heading];
            gsap.fromTo(
              targets,
              { opacity: 0, filter: "blur(10px)", y: 35 },
              {
                opacity: 1,
                filter: "blur(0px)",
                y: 0,
                duration: 1,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "filter,transform",
                scrollTrigger: {
                  trigger: heading,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });

          // 2. Subtle one-time 3D rolling word transition (avoids distracting continuous loop)
          const rollOut = root.querySelector<HTMLElement>("[data-roll-out]");
          const rollIn = root.querySelector<HTMLElement>("[data-roll-in]");
          if (rollOut && rollIn) {
            gsap.set(rollOut, { opacity: 1, yPercent: 0, rotateX: 0 });
            gsap.set(rollIn, { opacity: 0, yPercent: 105, rotateX: -62 });

            const rollTl = gsap.timeline({ delay: 0.45 });
            rollTl
              .to(rollOut, {
                yPercent: -105,
                rotateX: 62,
                opacity: 0,
                duration: 0.7,
                ease: "power3.inOut",
              })
              .to(
                rollIn,
                {
                  yPercent: 0,
                  rotateX: 0,
                  opacity: 1,
                  duration: 0.72,
                  ease: "power3.out",
                  clearProps: "transform",
                },
                0.08
              );
          }

          // 3. Paragraph reveal — opacity 0→1, y 20→0, blur 4px→0, 120ms stagger
          gsap.utils.toArray<HTMLElement>("[data-paragraph-group]").forEach((group) => {
            const paras = group.querySelectorAll<HTMLElement>("[data-paragraph]");
            if (!paras.length) return;
            gsap.fromTo(
              paras,
              { opacity: 0, y: 20, filter: "blur(4px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.8,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "filter,transform",
                scrollTrigger: {
                  trigger: group,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });

          // 4 & 5. Cinematic card reveal + desktop scrubbed 3D fan-out
          gsap.utils.toArray<HTMLElement>("[data-fan-grid]").forEach((grid) => {
            const cards = Array.from(
              grid.querySelectorAll<HTMLElement>("[data-fan-card]")
            );
            if (!cards.length) return;

            if (isDesktop && cards.length === 3) {
              const fanTl = gsap.timeline({
                scrollTrigger: {
                  trigger: grid,
                  start: "top 88%",
                  end: "top 34%",
                  scrub: 0.75,
                  onUpdate: (self) => {
                    if (self.progress >= 0.98) {
                      cards.forEach((c) => {
                        c.style.filter = "";
                      });
                    }
                  },
                  onLeave: () => {
                    cards.forEach((c) => {
                      c.style.filter = "";
                    });
                  },
                },
              });

              fanTl
                .fromTo(
                  cards[0],
                  {
                    xPercent: 16,
                    y: 44,
                    scale: 0.94,
                    rotateX: 8,
                    rotateY: -12,
                    rotateZ: -3.2,
                    opacity: 0.12,
                  },
                  {
                    xPercent: 0,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                    opacity: 1,
                    ease: "power2.out",
                  },
                  0
                )
                .fromTo(
                  cards[1],
                  {
                    xPercent: 0,
                    y: 36,
                    scale: 0.96,
                    rotateX: 8,
                    rotateY: 0,
                    rotateZ: 0,
                    opacity: 0.2,
                  },
                  {
                    xPercent: 0,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                    opacity: 1,
                    ease: "power2.out",
                  },
                  0.04
                )
                .fromTo(
                  cards[2],
                  {
                    xPercent: -16,
                    y: 44,
                    scale: 0.94,
                    rotateX: 8,
                    rotateY: 12,
                    rotateZ: 3.2,
                    opacity: 0.12,
                  },
                  {
                    xPercent: 0,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                    rotateY: 0,
                    rotateZ: 0,
                    opacity: 1,
                    ease: "power2.out",
                  },
                  0
                );
            } else {
              // Mobile vertical staggered cinematic reveal
              gsap.fromTo(
                cards,
                {
                  opacity: 0,
                  filter: "blur(8px)",
                  y: 45,
                  scale: 0.96,
                  rotateX: 8,
                  transformPerspective: 1000,
                },
                {
                  opacity: 1,
                  filter: "blur(0px)",
                  y: 0,
                  scale: 1,
                  rotateX: 0,
                  duration: 1,
                  stagger: 0.12,
                  ease: "power3.out",
                  clearProps: "filter,transform",
                  scrollTrigger: {
                    trigger: grid,
                    start: "top 86%",
                    once: true,
                  },
                }
              );
            }
          });

          // Standalone cinematic cards & process rows (Direct Email bar, Contact card, Process)
          const cineGroups = gsap.utils.toArray<HTMLElement>("[data-cine-group]");
          cineGroups.forEach((group) => {
            const cards = group.querySelectorAll<HTMLElement>("[data-cine-card]");
            if (!cards.length) return;
            gsap.fromTo(
              cards,
              {
                opacity: 0,
                filter: "blur(8px)",
                y: 45,
                scale: 0.96,
                rotateX: 8,
                transformPerspective: 1000,
              },
              {
                opacity: 1,
                filter: "blur(0px)",
                y: 0,
                scale: 1,
                rotateX: 0,
                duration: 1,
                stagger: 0.12,
                ease: "power3.out",
                clearProps: "filter,transform",
                scrollTrigger: {
                  trigger: group,
                  start: "top 84%",
                  once: true,
                },
              }
            );
          });

          // 7. Scroll-linked section divider left-to-right expansion + moving highlight
          gsap.utils.toArray<HTMLElement>("[data-divider]").forEach((divider) => {
            const glow = divider.querySelector<HTMLElement>("[data-divider-glow]");
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: divider,
                start: "top 90%",
                end: "top 46%",
                scrub: 0.6,
              },
            });

            tl.fromTo(
              divider,
              { scaleX: 0 },
              { scaleX: 1, ease: "none", duration: 1 },
              0
            );

            if (glow) {
              tl.fromTo(
                glow,
                { xPercent: -110 },
                { xPercent: 320, ease: "none", duration: 1 },
                0.08
              );
            }
          });

          // Small hero accent hairline reveal
          gsap.utils.toArray<HTMLElement>("[data-hairline]").forEach((line) => {
            gsap.fromTo(
              line,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: line,
                  start: "top 90%",
                  once: true,
                },
              }
            );
          });

          // 8. Subtle scroll-linked parallax on ambient copper & teal light orbs
          const copperOrb = root.querySelector<HTMLElement>(
            '[data-ambient-orb="copper"]'
          );
          const tealOrb = root.querySelector<HTMLElement>(
            '[data-ambient-orb="teal"]'
          );
          if (copperOrb) {
            gsap.to(copperOrb, {
              y: isDesktop ? 180 : 90,
              x: isDesktop ? -40 : 0,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.8,
              },
            });
          }
          if (tealOrb) {
            gsap.to(tealOrb, {
              y: isDesktop ? -160 : -80,
              x: isDesktop ? 45 : 0,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.8,
              },
            });
          }
        }
      );
    } catch {
      // Keep all content crisp and visible if animation initialization fails
    }

    return () => {
      mm?.revert();
    };
  }, []);

  return (
    <div ref={pageRef} className={styles.page}>
      <SiteHeader activeRoute="about" fixed hidden={headerHidden} showCta />

      <StarfieldCanvas
        scrollOffsetRef={starOffsetRef}
        className={styles.starfield}
      />

      <main className={styles.main}>
        {/* SECTION 01 — Hero */}
        <section id="about-opening" className={styles.hero}>
          <div className={styles.heroTop}>
            <div className={styles.eyebrowRow}>
              <span
                className={styles.eyebrowLine}
                data-hairline
                aria-hidden="true"
              />
              <span className={styles.eyebrowCopper}>
                01 — FRAMELAB / PRITAM DAS
              </span>
            </div>
            <h1 className={styles.heroTitle} data-heading-reveal>
              <span className={styles.headingLine} data-heading-line>
                Digital experiences shaped
              </span>
              <span className={styles.headingLine} data-heading-line>
                by{" "}
                <span className={styles.rollingSlot}>
                  <span
                    className={`${styles.rollingWord} ${styles.rollingWordAccent}`}
                    data-roll-out
                    aria-hidden="true"
                  >
                    spatial
                  </span>
                  <span
                    className={`${styles.rollingWord} ${styles.rollingWordFinal}`}
                    data-roll-in
                  >
                    kinetic
                  </span>
                </span>{" "}
                precision.
              </span>
            </h1>
          </div>

          <div className={styles.heroBottom}>
            <div className={styles.scrollPrompt}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className={styles.scrollPromptIcon}
              >
                <path
                  d="M12 5V19M12 19L6 13M12 19L18 13"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className={styles.scrollPromptText}>Scroll to explore</span>
            </div>

            <div className={styles.heroCopy} data-paragraph-group>
              <div
                className={styles.hairlineAccent}
                data-hairline
                aria-hidden="true"
              />
              <p className={styles.bodyMuted} data-paragraph>
                FrameLab is the independent studio practice of Pritam Das —
                crafting high-contrast web interfaces, real-time 3D
                environments, and responsive motion systems for ambitious
                products and brands.
              </p>
              <div className={styles.buttonRow}>
                <a href="#design-guidance" className={styles.btnPrimary}>
                  <span>Design guidance</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className={`${styles.btnArrow} ${styles.btnArrowDown}`}
                  >
                    <path
                      d="M12 5V19M12 19L6 13M12 19L18 13"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=Website%20Project%20Inquiry`}
                  className={styles.btnSecondary}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className={styles.iconTeal}
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M3 7L12 13L21 7"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Discuss a project</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02 — Practice */}
        <div className={styles.sectionBlock}>
          <SectionDivider />
          <section id="practice" className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.eyebrowTeal}>02 — PRACTICE</span>
              <h2 className={styles.sectionTitle} data-heading-reveal>
                <span className={styles.headingLine} data-heading-line>
                  Design meets
                </span>
                <span className={styles.headingLine} data-heading-line>
                  real-time engineering.
                </span>
              </h2>
            </div>
            <div className={styles.sectionBodyRight} data-paragraph-group>
              <p className={styles.bodyLead} data-paragraph>
                I&rsquo;m Pritam Das, a creative web designer and front-end
                developer working at the intersection of editorial typography,
                WebGL shaders, and fluid interaction.
              </p>
              <p className={styles.bodyMuted} data-paragraph>
                Every engagement begins with clarity of intent — stripping away
                visual noise until structure, pacing, and material contrast carry
                the story. From first impression to micro-interaction, each
                interface is engineered to feel effortless across devices.
              </p>
            </div>
          </section>
        </div>

        {/* SECTION 03 — Capabilities */}
        <div className={styles.sectionBlock}>
          <SectionDivider />
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.eyebrowCopper}>03 — CAPABILITIES</span>
              <h2 className={styles.sectionTitle} data-heading-reveal>
                <span className={styles.headingLine} data-heading-line>
                  What I bring
                </span>
                <span className={styles.headingLine} data-heading-line>
                  to a project
                </span>
              </h2>
            </div>
            <div
              className={`${styles.cardGridThree} ${styles.capabilitiesGrid}`}
              data-fan-grid
            >
              {CAPABILITIES.map((item) => (
                <div
                  key={item.title}
                  data-fan-card
                  className={styles.fanCardWrap}
                >
                  <AboutSpotlightCard
                    className={`${styles.serviceCard} ${
                      item.accent === "copper"
                        ? styles.serviceCardCopper
                        : styles.serviceCardTeal
                    }`}
                  >
                    <div className={styles.cardPreview}>{item.icon}</div>
                    <h3 className={styles.cardHeading}>{item.title}</h3>
                    <p className={styles.cardCopy}>{item.description}</p>
                  </AboutSpotlightCard>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* SECTION 04 — Process */}
        <div className={styles.sectionBlock}>
          <SectionDivider />
          <section id="process" className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.eyebrowCopper}>04 — PROCESS</span>
              <h2 className={styles.sectionTitle} data-heading-reveal>
                <span className={styles.headingLine} data-heading-line>
                  How I work
                </span>
              </h2>
            </div>
            <div className={styles.processList} data-cine-group>
              {PROCESS_STEPS.map((step) => (
                <article
                  key={step.label}
                  className={styles.processRow}
                  data-cine-card
                >
                  <span
                    className={`${styles.processLabel} ${
                      step.tone === "copper"
                        ? styles.processLabelCopper
                        : styles.processLabelTeal
                    }`}
                  >
                    {step.label}
                  </span>
                  <p className={`${styles.bodyMuted} ${styles.processDesc}`}>
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* SECTION 05 — Guidance & Collaboration */}
        <div className={styles.sectionBlock}>
          <SectionDivider />
          <section id="design-guidance" className={styles.sectionStacked}>
            <div className={styles.splitIntro}>
              <div className={styles.guidanceHead}>
                <span className={styles.eyebrowCopper}>
                  05 — GUIDANCE &amp; COLLABORATION
                </span>
                <h2 className={styles.displayHeading} data-heading-reveal>
                  <span className={styles.headingLine} data-heading-line>
                    Need help bringing
                  </span>
                  <span className={styles.headingLine} data-heading-line>
                    your ideas to life?
                  </span>
                </h2>
                <div
                  className={styles.hairlineAccent}
                  data-hairline
                  aria-hidden="true"
                />
              </div>

              <div className={styles.guidanceCopy} data-paragraph-group>
                <p className={styles.bodyLead} data-paragraph>
                  Whether you&rsquo;re planning a cinematic website, exploring
                  interactive 3D design, or looking for guidance on motion and web
                  interactions, I&rsquo;m open to discussing your ideas.
                </p>
                <p className={styles.bodyMuted} data-paragraph>
                  If you need help choosing a visual direction, planning
                  animations, or understanding how to bring a creative website
                  together, feel free to contact me.
                </p>
              </div>
            </div>

            <div className={styles.cardGridThree} data-fan-grid>
              {GUIDANCE_AREAS.map((area) => (
                <div
                  key={area.number}
                  data-fan-card
                  className={styles.fanCardWrap}
                >
                  <AboutSpotlightCard
                    className={`${styles.serviceCard} ${
                      area.tone === "copper"
                        ? styles.serviceCardCopper
                        : styles.serviceCardTeal
                    }`}
                  >
                    <div className={styles.supportTop}>
                      <span
                        className={
                          area.tone === "copper"
                            ? styles.eyebrowCopper
                            : styles.eyebrowTeal
                        }
                      >
                        {area.number}
                      </span>
                      {area.icon}
                    </div>
                    <h3 className={styles.cardHeading}>{area.title}</h3>
                    <p className={styles.cardCopy}>{area.description}</p>
                  </AboutSpotlightCard>
                </div>
              ))}
            </div>

            <div className={styles.directBarWrap} data-cine-group>
              <AboutSpotlightCard cineCard className={styles.directBar}>
                <div className={styles.emailBlock}>
                  <div className={styles.orbitalBadge} aria-hidden="true">
                    <svg
                      className={styles.spinSlow}
                      width="26"
                      height="26"
                      viewBox="0 0 28 28"
                      fill="none"
                    >
                      <circle
                        cx="14"
                        cy="14"
                        r="10.5"
                        stroke="#E8986E"
                        strokeWidth="1.2"
                        strokeDasharray="6 4"
                      />
                      <circle
                        cx="14"
                        cy="14"
                        r="5.5"
                        stroke="#53BBBA"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>
                  <div className={styles.emailMeta}>
                    <span className={styles.emailLabel}>Direct Email</span>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className={styles.emailValue}
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </div>
                </div>

                <div className={styles.buttonRow}>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=Creative%20Design%20Guidance`}
                    className={styles.btnPrimary}
                  >
                    <span>Ask for guidance</span>
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=Website%20Project%20Inquiry`}
                    className={styles.btnSecondary}
                  >
                    <span>Discuss a project</span>
                  </a>
                </div>
              </AboutSpotlightCard>
            </div>
          </section>

        {/* Unified contact, collection, and site footer */}
        </div>
        <footer className={styles.footerSection} aria-label="FrameLab footer">
          <SectionDivider />
          <div className={styles.footerInner}>
            <div className={styles.footerTop}>
              <section className={styles.footerContact} aria-labelledby="footer-contact-title">
                <div className={styles.footerEyebrow}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M4 5.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 3v-3h-1a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  </svg>
                  <span>06 — CONTACT</span>
                </div>
                <h2 id="footer-contact-title" className={styles.contactTitle}>
                  Have a project in mind?
                </h2>
                <p className={styles.footerLeadCopy}>
                  Available for select freelance collaborations, product launches, and interactive web experiences. Let’s build something deliberate.
                </p>
                <div className={styles.footerActions}>
                  <a href={`mailto:${CONTACT_EMAIL}`} className={styles.btnPrimary}>
                    <span>Email me</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                  <button type="button" onClick={handleCopyEmail} className={styles.btnSecondary}>
                    <span>{copied ? "Copied" : "Copy email"}</span>
                  </button>
                  <a href="https://github.com/OriginLab-dev" target="_blank" rel="noopener noreferrer" className={styles.btnSecondary}>
                    <span>View GitHub ↗</span>
                  </a>
                </div>
              </section>

              <div className={styles.collectionCard}>
                <div className={styles.collectionCardHead}>
                  <span className={styles.footerEyebrow}>07 — COLLECTION</span>
                  <span className={styles.collectionIcon} aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
                      <rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
                      <rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
                      <rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </span>
                </div>
                <h3 className={styles.collectionTitle}>Explore the collection</h3>
                <p className={styles.collectionCopy}>
                  Continue through the interactive visual studies, shader experiments, and motion prototypes inside FrameLab.
                </p>
                <div className={styles.collectionCardFoot}>
                  <Link href="/" className={styles.collectionLink}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M19 12H5M5 12L11 6M5 12L11 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Back to gallery</span>
                  </Link>
                  <span className={styles.studyCount}>04 STUDIES</span>
                </div>
              </div>
            </div>

            <div className={styles.footerDirectory}>
              <div className={styles.footerAbout}>
                <div className={styles.footerWordmark}>
                  <FrameLabLogo size={24} />
                  <span>FrameLab</span>
                </div>
                <p>Independent creative web design and real-time engineering studio led by Pritam Das.</p>
                <span className={styles.availabilityPill}>
                  <span aria-hidden="true" /> OPEN FOR SELECT PROJECTS
                </span>
              </div>

              <nav className={styles.footerColumn} aria-label="Studio">
                <h3>STUDIO</h3>
                <a href="#practice">Practice</a>
                <a href="#capabilities">Capabilities</a>
                <a href="#process">Process</a>
                <a href="#design-guidance">Guidance</a>
              </nav>

              <nav className={styles.footerColumn} aria-label="Work">
                <h3>WORK</h3>
                <Link href="/">Gallery</Link>
                <Link href="/experiences/orbital-atlas">Orbital Atlas</Link>
                <Link href="/experiences/helio-drift">Helio Drift</Link>
                <Link href="/experiences/concrete-rhythm">Concrete Rhythm</Link>
              </nav>

              <nav className={styles.footerColumn} aria-label="Connect">
                <h3>CONNECT</h3>
                <a className={styles.footerEmailLink} href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
                <a href="https://github.com/OriginLab-dev" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              </nav>
            </div>

            <div className={styles.footerBase}>
              <span>© 2026 FRAMELAB — PRITAM DAS. DESIGN &amp; REAL-TIME ENGINEERING.</span>
              <a href="#about-opening">BACK TO TOP ↑</a>
            </div>
          </div>
        </footer>
      </main>

      <div className={styles.persistentBadge} aria-hidden="true">
        <FrameLabLogo size={26} className={styles.spinSlow} />
      </div>
    </div>
  );
}
