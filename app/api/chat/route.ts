import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    // Keep only a short, validated conversation window. Never trust client-supplied roles or content types.
    const history: ChatMessage[] = Array.isArray(body.history)
      ? body.history
          .filter((item: unknown): item is { role: string; content: string } =>
            !!item &&
            typeof item === "object" &&
            "role" in item &&
            "content" in item &&
            typeof item.role === "string" &&
            typeof item.content === "string" &&
            (item.role === "user" || item.role === "assistant")
          )
          .slice(-20)
          .map((item: { role: string; content: string }) => ({
            role: item.role as ChatMessage["role"],
            content: item.content.slice(0, 6000),
          }))
      : [];

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The Gemini API key is missing. Add GEMINI_API_KEY in Vercel, then redeploy." },
        { status: 503 }
      );
    }

    const contents = [...history, { role: "user" as const, parts: [{ text: message }] }]
      .map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content ?? item.parts?.[0]?.text ?? "" }],
      }))
      .filter((item) => item.parts[0].text);

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are Vortex, a helpful, clear, friendly AI assistant created by Vortex AI Technologies. Use the previous messages in this conversation to maintain context and remember details the user has shared in this chat. Do not claim to remember information that is not present in the conversation. Be honest, useful, and concise."
            }]
          },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const providerMessage = String(data?.error?.message ?? "").toLowerCase();
      let error = "The Gemini AI service couldn't process the request. Please try again.";

      if (upstream.status === 400 || upstream.status === 403) {
        error = "Gemini rejected the API key or request. Check that GEMINI_API_KEY is valid and its API is enabled.";
      } else if (upstream.status === 401) {
        error = "The Gemini API key was rejected. Create or check your key in Google AI Studio.";
      } else if (upstream.status === 404) {
        error = "The selected Gemini model is unavailable for this API key. Check model access in Google AI Studio.";
      } else if (upstream.status === 429 && (providerMessage.includes("quota") || providerMessage.includes("resource_exhausted"))) {
        error = "Vortex has reached the Gemini free-tier usage limit. Please wait for the quota to reset and try again.";
      } else if (upstream.status === 429) {
        error = "Gemini is receiving too many requests. Wait a moment and try again.";
      }

      console.error("Vortex Gemini provider error:", upstream.status, data?.error?.status ?? "unknown", data?.error?.message ?? "No provider message");
      return NextResponse.json({ error }, { status: 502 });
    }

    const reply = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("")
      .trim();

    if (typeof reply !== "string" || !reply) {
      console.error("Vortex Gemini returned no text.", data?.promptFeedback?.blockReason ?? "no candidate text");
      return NextResponse.json(
        { error: "Gemini returned no text for that message. Please try asking another way." },
        { status: 502 }
      );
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
