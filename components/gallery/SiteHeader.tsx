import Link from "next/link";
import { FrameLabLogo } from "./FrameLabLogo";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  activeRoute: "gallery" | "about";
  fixed?: boolean;
  hidden?: boolean;
  showCta?: boolean;
}

export function SiteHeader({
  activeRoute,
  fixed = false,
  hidden = false,
  showCta = false,
}: SiteHeaderProps) {
  return (
    <header
      className={`${styles.header} ${fixed ? styles.headerFixed : ""} ${
        hidden ? styles.headerHidden : ""
      }`}
      aria-hidden={hidden || undefined}
      inert={hidden}
    >
      <Link href="/" className={styles.brand}>
        <FrameLabLogo size={28} />
        <span className={styles.wordmark}>FrameLab</span>
      </Link>

      <div className={styles.actions}>
        {showCta && (
          <a
            href="mailto:pd743701@gmail.com?subject=Website%20Project%20Inquiry"
            className={styles.ctaPill}
          >
            Discuss a project
          </a>
        )}

        <nav aria-label="Primary navigation" className={styles.navPill}>
          <Link
            href="/"
            aria-current={activeRoute === "gallery" ? "page" : undefined}
            className={`${styles.navLink} ${
              activeRoute === "gallery" ? styles.navLinkActive : ""
            }`}
          >
            Gallery
          </Link>
          <Link
            href="/about"
            aria-current={activeRoute === "about" ? "page" : undefined}
            className={`${styles.navLink} ${
              activeRoute === "about" ? styles.navLinkActive : ""
            }`}
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
