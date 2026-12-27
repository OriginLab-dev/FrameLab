import Link from "next/link";
import { notFound } from "next/navigation";
import { experiences, getExperienceBySlug } from "@/data/experiences";

interface ExperiencePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return experiences.map((experience) => ({
    slug: experience.slug,
  }));
}

export default async function ExperiencePage({ params }: ExperiencePageProps) {
  const { slug } = await params;
  const experience = getExperienceBySlug(slug);

  if (!experience) {
    notFound();
  }

  return (
    <main>
      <Link href="/">Back to gallery</Link>
      <h1>{experience.title}</h1>
      <p>{experience.description}</p>
    </main>
  );
}
