import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The AI key is missing. Add OPENAI_API_KEY in Vercel, then redeploy." },
        { status: 503 }
      );
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are Vortex, a helpful, clear, friendly AI assistant created by Vortex AI Technologies.",
          },
          { role: "user", content: message },
        ],
      }),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const code = data?.error?.code ?? data?.error?.type ?? "";
      let error = "The AI provider rejected the request. Please try again.";
      if (upstream.status === 401) {
        error = "Your OpenAI API key was rejected. Check that OPENAI_API_KEY is correct and active in Vercel.";
      } else if (upstream.status === 429 && (code === "insufficient_quota" || String(data?.error?.message ?? "").toLowerCase().includes("quota"))) {
        error = "Your OpenAI API account has no available API credits or has reached its billing limit. Check API billing and usage.";
      } else if (upstream.status === 429) {
        error = "The AI service is receiving too many requests. Wait a moment and try again.";
      } else if (upstream.status === 404) {
        error = "The selected AI model is unavailable to this API project. Check model access.";
      }
      console.error("Vortex AI provider error:", upstream.status, code);
      return NextResponse.json({ error }, { status: 502 });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      console.error("Vortex AI returned an empty response.");
      return NextResponse.json({ error: "The AI service returned an empty response. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Vortex chat route error:", error);
    return NextResponse.json(
      { error: "Vortex couldn't reach the AI service. Please try again shortly." },
      { status: 500 }
    );
  }
}
