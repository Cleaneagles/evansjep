import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { lessons } from "@/lib/engineering-lessons";
import { curriculum } from "@/lib/learning-curriculum";
import { learningJourneys, orderJourney } from "@/lib/learning-journeys";
import { JourneyProgress } from "./journey-progress";

export const metadata = pageMetadata("Learning Journeys", "Structured technical learning and practical exercises.", "/journeys");

const journeys = learningJourneys.map(journey => ({
  id: journey.id, title: journey.title, description: journey.description,
  steps: orderJourney(journey.goals).map(id => {
    const lesson = lessons.find(item => item.id === id);
    if (!lesson) throw new Error("Learning journey references unknown lesson");
    return { id, title: lesson.title, domain: lesson.domain, exercise: lesson.exercise, minutes: curriculum[id].minutes };
  }),
}));

export default function Journeys() {
  return (
    <Editorial title="Learning Journeys" intro="Develop understanding through structured study and practical application.">
      <p>Choose a journey. Lessons are ordered by prerequisites; revisit a concept or proceed at your own pace. Completion is self-reported, not an accredited qualification.</p>
      <JourneyProgress journeys={journeys} />
      <section>
        <h2>Apply what you learn.</h2>
        <p>Prepare a small digital portfolio project, test it with fictional data and reflect on your progress.</p>
        <Link href="/studio/skills">Open the digital skills practice project</Link>
      </section>
    </Editorial>
  );
}
