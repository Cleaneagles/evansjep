import { EnvironmentHero } from "@/components/EnvironmentHero";
import { ArchitecturePicture } from "@/components/ArchitecturePicture";
import { signatureMedia } from "@/lib/signature-media";
import Link from "next/link";
export const metadata = { title: "Pectran", robots: { index: false, follow: false } };
export default function Pectran() {
  return <main className="editorial">
    <EnvironmentHero label="PECTRAN" position="right" title="Architecting what comes next." intro="PECTRAN — Research, architecture, engineering and enterprise creation." image={signatureMedia("enterprise.webp", process.env.NEXT_PUBLIC_ENTERPRISE_IMAGE_URL)} />
    <div className="ej-pectran-architecture" aria-label="Architectural editorial studies">
      <figure><ArchitecturePicture asset="institution" /></figure>
      <figure><ArchitecturePicture asset="structure" /></figure>
    </div>
    <p>Research, architecture, engineering and enterprise creation.</p>
    <p>The institutional website link is awaiting verification.</p>
    <Link className="text-link" href="/collaboration">Explore collaboration</Link>
  </main>;
}
