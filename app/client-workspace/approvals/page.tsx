import { notFound } from "next/navigation";
import { commercialReviewAvailable } from "@/lib/commercial-review";
import { ApprovalDesk } from "@/components/ApprovalDesk";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Proposal approvals · Fictional walkthrough",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function ApprovalsPage() {
  if (!commercialReviewAvailable(process.env)) notFound();
  return <ApprovalDesk mode="walkthrough" />;
}
