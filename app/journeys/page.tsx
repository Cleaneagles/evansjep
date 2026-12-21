import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { lessons } from "@/lib/engineering-lessons";
import { JourneyProgress } from "./journey-progress";

export const metadata = pageMetadata("Learning Journeys", "Structured technical learning and practical exercises.", "/journeys");

const sequence = ["software", "architecture", "distributed", "cloud", "security", "ai", "agents"];
const steps = sequence.flatMap(id => lessons.filter(lesson => lesson.id === id).map(lesson => ({ id: lesson.id, title: lesson.title, domain: lesson.domain, exercise: lesson.exercise })));

export default function Journeys() {
  return (
    <Editorial title="Learning Journeys" intro="Develop understanding through structured study and practical application.">
      <h2>Systems engineering foundations</h2>
      <p>Follow these existing instructional lessons in order or at your own pace. Completion is self-reported, not an accredited qualification.</p>
      <JourneyProgress steps={steps} />
    </Editorial>
  );
}
