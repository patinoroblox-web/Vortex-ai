import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        reply: "Thanks for trying Vortex Chat! ✨\n\nThis is the first demo build from Vortex AI Technologies. The chat interface is working, but the live AI engine has not been connected yet. Add an OPENAI_API_KEY environment variable to enable real AI responses.\n\nYour message was: " + message
      });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are Vortex, a helpful, clear, friendly AI assistant created by Vortex AI Technologies." },
          { role: "user", content: message }
        ]
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: "The AI provider returned an error." }, { status: 502 });
    return NextResponse.json({ reply: data.choices?.[0]?.message?.content ?? "I couldn't generate a response." });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}