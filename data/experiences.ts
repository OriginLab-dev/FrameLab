export type ExperienceCategory =
  | "3d-study"
  | "space-experience"
  | "architectural-motion"
  | "environmental-scene";

export interface Experience {
  slug: string;
  number: string;
  category: ExperienceCategory;
  categoryLabel: string;
  title: string;
  description: string;
  previewImage: string;
  atmosphere: string;
}

export const experiences: Experience[] = [
  {
    slug: "chrome-forms",
    number: "01",
    category: "3d-study",
    categoryLabel: "3D STUDY",
    title: "Chrome Forms",
    description:
      "An interactive study of reflective metal, light and evolving geometry.",
    previewImage: "/images/chrome-forms.jpg",
    atmosphere:
      "radial-gradient(circle at 36% 48%, rgba(50, 159, 159, 0.14) 0%, rgba(20, 29, 34, 0.9) 34%, rgba(10, 17, 20, 0.96) 62%, rgba(7, 12, 14, 1) 100%), radial-gradient(circle at 78% 28%, rgba(201, 126, 86, 0.08) 0%, transparent 50%)",
  },
  {
    slug: "orbital-atlas",
    number: "02",
    category: "space-experience",
    categoryLabel: "SPACE EXPERIENCE",
    title: "Orbital Atlas",
    description:
      "A real-time celestial cartography study mapping deep-space rings and telemetry.",
    previewImage: "/images/orbital-atlas.png",
    atmosphere:
      "radial-gradient(circle at 38% 52%, rgba(83, 187, 186, 0.15) 0%, rgba(20, 29, 34, 0.9) 36%, rgba(10, 17, 20, 0.96) 64%, rgba(7, 12, 14, 1) 100%), radial-gradient(circle at 74% 34%, rgba(232, 152, 110, 0.07) 0%, transparent 50%)",
  },
  {
    slug: "concrete-rhythm",
    number: "03",
    category: "architectural-motion",
    categoryLabel: "ARCHITECTURAL MOTION",
    title: "Concrete Rhythm",
    description:
      "Brutalist monolithic forms choreographed with grazing copper and teal light.",
    previewImage: "/images/concrete-rhythm.png",
    atmosphere:
      "radial-gradient(circle at 35% 46%, rgba(201, 126, 86, 0.13) 0%, rgba(20, 29, 34, 0.9) 35%, rgba(10, 17, 20, 0.96) 63%, rgba(7, 12, 14, 1) 100%), radial-gradient(circle at 76% 30%, rgba(50, 159, 159, 0.09) 0%, transparent 50%)",
  },
  {
    slug: "helio-drift",
    number: "04",
    category: "environmental-scene",
    categoryLabel: "ENVIRONMENTAL SCENE",
    title: "Helio Drift",
    description:
      "Atmospheric volcanic terrain reacting to solar horizon shifts and drifting mist.",
    previewImage: "/images/helio-drift.png",
    atmosphere:
      "radial-gradient(circle at 37% 50%, rgba(232, 152, 110, 0.14) 0%, rgba(20, 29, 34, 0.9) 34%, rgba(10, 17, 20, 0.96) 62%, rgba(7, 12, 14, 1) 100%), radial-gradient(circle at 72% 26%, rgba(83, 187, 186, 0.08) 0%, transparent 50%)",
  },
];

export function getExperienceBySlug(slug: string): Experience | undefined {
  return experiences.find((experience) => experience.slug === slug);
}
