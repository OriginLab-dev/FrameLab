import { GalleryStage } from "@/components/gallery/GalleryStage";
import { experiences } from "@/data/experiences";

export default function HomePage() {
  return <GalleryStage experiences={experiences} />;
}
