import type { Metadata } from "next";
import { AboutPageClient } from "@/components/about/AboutPageClient";

export const metadata: Metadata = {
  title: "About — FrameLab",
  description:
    "FrameLab is the independent studio practice of Pritam Das — crafting high-contrast web interfaces, real-time 3D environments, and responsive motion systems.",
};

export default function AboutPage() {
  return <AboutPageClient />;
}
