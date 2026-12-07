import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formId = process.env.FORMSPREE_FORM_ID;
  if (!formId || !/^[a-zA-Z0-9]+$/.test(formId)) {
    return NextResponse.json({ error: "Contact form is unavailable." }, { status: 503 });
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const topic = String(data.get("topic") ?? "");
  const message = String(data.get("message") ?? "").trim();
  const topics = ["Join the community", "General enquiry", "Feedback or an issue", "Collaboration"];

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 || !topics.includes(topic) || !message || message.length > 3000) {
    return NextResponse.json({ error: "Please check your form details." }, { status: 400 });
  }

  const submission = new FormData();
  submission.set("name", name);
  submission.set("email", email);
  submission.set("topic", topic);
  submission.set("message", message);
  submission.set("_subject", `Genki: ${topic}`);

  try {
    const response = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      body: submission,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Your message could not be sent." }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Your message could not be sent." }, { status: 502 });
  }
}
