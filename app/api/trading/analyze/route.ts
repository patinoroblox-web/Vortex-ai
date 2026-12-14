import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const transcript = typeof body.transcript === "string" ? body.transcript.trim() : "";
    const videoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
    if (!transcript || transcript.length > 30000) {
      return NextResponse.json({ error: "Please provide a transcript under 30,000 characters." }, { status: 400 });
    }
    if (videoUrl && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(videoUrl)) {
      return NextResponse.json({ error: "Please enter a valid YouTube URL." }, { status: 400 });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI analysis is not configured yet. Add GEMINI_API_KEY in Vercel and redeploy." }, { status: 503 });

    const prompt = `Analyze this trading strategy material. Do not invent rules or claim profitability. If a detail is absent, say it is unspecified. Distinguish explicit rules from assumptions. Return ONLY valid JSON with this shape: {"summary":"string","rules":["string"],"indicators":["string"],"entries":["string"],"exits":["string"],"risks":["string"]}. Include ambiguity, look-ahead bias, spread/commission/slippage omissions, timeframe and market limitations in risks when relevant. Video reference: ${videoUrl || "not supplied"}\n\nMATERIAL:\n${transcript}`;
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json", maxOutputTokens: 1800 } }),
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json({ error: "The AI provider could not analyze this material. Check the Gemini key, model access and quota." }, { status: 502 });
    const raw = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("");
    if (!raw) return NextResponse.json({ error: "The AI returned an empty analysis. Please try again." }, { status: 502 });
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    const analysis = JSON.parse(cleaned);
    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Trading strategy analysis failed:", error);
    return NextResponse.json({ error: "Unable to analyze the strategy. Please check the input and try again." }, { status: 500 });
  }
}
