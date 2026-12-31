import { notFound } from "next/navigation";
import { commercialReviewAvailable } from "@/lib/commercial-review";
import { CommercialWorkspace } from "@/components/CommercialWorkspace";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Project workspace · Interactive review",
  description: "Explore the illustrative Evans Jep client and founder project workflow using fictional examples only.",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function ClientWorkspacePage() {
  if (!commercialReviewAvailable(process.env, process.env.EJ_BUILD_DEPLOYMENT ?? "unclassified")) notFound();
  return <CommercialWorkspace />;
}
