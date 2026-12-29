import { notFound } from "next/navigation";
import { otpIdentity } from "@/lib/appwrite/otp-review";
import { OtpReview } from "./otp-review";

export const dynamic = "force-dynamic";
export const metadata = { title: "Local email OTP acceptance", robots: { index: false, follow: false }, referrer: "no-referrer" as const };

export default function Page() {
  if (!otpIdentity(process.env, "operator")) notFound();
  return <OtpReview />;
}
