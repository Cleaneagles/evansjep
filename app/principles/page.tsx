import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Principles",
  "Long-term thinking, stewardship and useful work.",
  "/principles",
);

export default function Principles() {
  return (
    <Editorial title="Principles" intro={identity.principle}>
      <section className="reading reading-section">
        <h2>Creation and responsibility</h2>
        <p>God alone is the Creator. Made in His image, we are entrusted to cultivate, steward and develop what He has given us. Christ remains the foundation of purpose, not human accomplishment.</p>
        <p>Let knowledge inform creation, engineering transform ideas into reality, research advance understanding, and enterprise establish lasting value.</p>
        <p>{identity.signature} {identity.foundation} {identity.doxology}</p>
      </section>
      <ul className="editorial-list">
        <li>
          <h2>Long-term thinking</h2>
          <p>Long-term thinking grounds decisions beyond the immediate cycle.</p>
        </li>
        <li>
          <h2>Stewardship</h2>
          <p>Stewardship is the operating principle for people, capital, and time.</p>
        </li>
        <li>
          <h2>Value creation</h2>
          <p>Value creation is defined by usefulness, longevity, and trust.</p>
        </li>
      </ul>
    </Editorial>
  );
}
