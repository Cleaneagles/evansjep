import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { commercialSeat, commercialJournalConfig } from "@/lib/commercial-access";
import { configuredOrigin, currentMember } from "@/lib/appwrite/server";
import { ApprovalDesk } from "@/components/ApprovalDesk";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Commercial review · Local acceptance",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function CommercialPage() {
  const origin = configuredOrigin();
  if (!origin || !commercialJournalConfig(process.env) || (await headers()).get("host") !== new URL(origin).host) notFound();
  const member = await currentMember().catch(() => null);
  if (!commercialSeat(process.env, member)) notFound();
  return <ApprovalDesk mode="member" />;
}
