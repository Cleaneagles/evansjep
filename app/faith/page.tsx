import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { signatureMedia } from "@/lib/signature-media";

export const metadata = pageMetadata("Faith & Convictions", "Personal biblical foundations, spiritual writings and convictions.", "/faith");

const collections = [
  { title: "Biblical knowledge", description: "Scripture references, foundational studies and spiritual development.", href: "/divine-architecture" },
  { title: "Personal convictions", description: "The principles that inform personal choices and purposeful work.", href: "/principles" },
  { title: "Declarations", description: "Annual words and personal declarations.", href: "/my-word" },
  { title: "Spiritual writings", description: "Explore the existing editorial collections.", href: "/divine-architecture/reflections" },
];

export default function Faith() {
  return (
    <Editorial title="Faith & Convictions" intro="My biblical foundations, personal convictions and spiritual life." environment={{ title: "Faith & Convictions", image: signatureMedia("contemplation.webp", process.env.NEXT_PUBLIC_CONTEMPLATION_IMAGE_URL), action: { href: "#faith-collections", label: "Explore the collections" } }}>
      <section className="reading reading-section">
        <h2 id="faith-collections" tabIndex={-1}>Faith as a personal foundation.</h2>
        <p>This space expresses personal Christian convictions, distinct from the institutional communications of independent enterprises.</p>
        <ul className="editorial-list">
          {collections.map((item) => <li key={item.href}><h3><Link href={item.href}>{item.title}</Link></h3><p>{item.description}</p></li>)}
        </ul>
        <p>Private reflections remain device-local. Scripture references and study prompts are distinct from approved theological interpretations.</p>
      </section>
    </Editorial>
  );
}
