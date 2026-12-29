import { NextResponse } from "next/server";
import { readContactBody, validateContactPayload } from "@/lib/contact";
import { contactClient } from "@/lib/supabase";
import { reserveContactQuota } from "@/lib/contact-rate-limit";
import { contactOriginAllowed } from "@/lib/contact-origin";

const errors = {
  400: "Submit a valid JSON message.",
  413: "The message is too large.",
  415: "Submit the message as JSON.",
};

export async function POST(request: Request) {
  if (!contactOriginAllowed(request)) {
    return NextResponse.json({ error: "Submit correspondence from this site." }, { status: 403 });
  }

  const body = await readContactBody(request);
  if (body.status !== 200) {
    return NextResponse.json(
      { error: errors[body.status as keyof typeof errors] },
      { status: body.status },
    );
  }

  const validation = validateContactPayload(body.data);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const client = contactClient();
    if (client) {
      const quota = await reserveContactQuota(request, validation.email);
      if (quota === "limited") {
        return NextResponse.json(
          { error: "Too many correspondence attempts. Please try again later." },
          { status: 429, headers: { "Retry-After": "600", "Cache-Control": "no-store" } },
        );
      }
      if (quota !== "allowed") {
        return NextResponse.json({ error: "The contact form is currently unavailable." }, { status: 503 });
      }
      const { error } = await client.from("contacts").insert({
        email: validation.email,
        message: validation.message,
      });
      if (!error) return NextResponse.json({ success: true }, { status: 201 });
      console.error("Contact insert failed");
    }
  } catch {
    console.error("Contact provider unavailable");
  }

  return NextResponse.json({ error: "The contact form is currently unavailable." }, { status: 503 });
}
