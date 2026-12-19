import { NextResponse } from "next/server";
import { readContactBody, validateContactPayload } from "@/lib/contact";
import { contactClient } from "@/lib/supabase";

const errors = {
  400: "Submit a valid JSON message.",
  413: "The message is too large.",
  415: "Submit the message as JSON.",
};

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") {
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
