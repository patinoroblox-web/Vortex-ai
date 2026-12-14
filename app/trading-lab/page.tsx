"use client";

import { useState, type CSSProperties, type FormEvent } from "react";

type Analysis = { summary: string; rules: string[]; indicators: string[]; entries: string[]; exits: string[]; risks: string[] };

export default function TradingLab() {
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze(event: FormEvent) {
    event.preventDefault();
    setError("");
    setAnalysis(null);
    if (!transcript.trim()) {
      setError("Paste the video's transcript or the strategy rules first. A link alone does not give Vortex permission or technical access to extract the video.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/trading/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl, transcript }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Strategy analysis failed.");
      setAnalysis(data.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const field: CSSProperties = { width: "100%", padding: "13px 14px", borderRadius: 12, border: "1px solid var(--border, #30313b)", background: "var(--panel, #fffefa)", color: "inherit", font: "inherit", outlineOffset: 2 };
  const panel: CSSProperties = { border: "1px solid var(--border, #30313b)", borderRadius: 16, padding: 22, background: "var(--panel, #15161d)" };

  return (
    <main style={{ minHeight: "100vh", padding: "28px 18px 60px", backgroundImage: "radial-gradient(ellipse at 50% 0%, rgba(111,145,112,.09), transparent 55%)", background: "var(--background, #f5f6f1)", color: "var(--foreground, #263329)" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <a href="/" style={{ color: "#55765d", textDecoration: "none", fontSize: 14 }}>← Back to Vortex</a>
        <header style={{ margin: "30px 0 28px" }}>
          <div style={{ color: "#aaa4ff", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>VORTEX WORKSPACE</div>
          <h1 style={{ fontSize: "clamp(32px, 6vw, 48px)", letterSpacing: -1.5, margin: "10px 0" }}>Trading Lab</h1>
          <p style={{ color: "var(--muted, #778276)", maxWidth: 650, lineHeight: 1.65 }}>Turn a trading lesson into a clear, testable rule set. Review the rules before testing them on historical data or a demo account.</p>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 14, marginBottom: 20 }}>
          {[["01", "Analyze a strategy", "Submit a video reference and its transcript. Vortex organizes the rules."], ["02", "Validate the rules", "Review entries, exits, indicators and risk conditions before testing."], ["03", "Test safely", "Historical backtesting and paper trading are planned next. No live orders are placed."]].map(([n, title, desc]) => (
            <section key={n} style={{ ...panel, padding: 18 }}>
              <div style={{ color: "#aaa4ff", fontSize: 12, fontWeight: 700 }}>{n}</div>
              <h3 style={{ margin: "9px 0 6px", fontSize: 16 }}>{title}</h3>
              <p style={{ color: "var(--muted, #a1a1aa)", fontSize: 13, lineHeight: 1.55, margin: 0 }}>{desc}</p>
            </section>
          ))}
        </div>

        <form onSubmit={analyze} style={{ ...panel, display: "grid", gap: 14 }}>
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 20 }}>Strategy source</h2>
            <p style={{ color: "var(--muted, #a1a1aa)", fontSize: 13, margin: 0 }}>Add the YouTube URL as a reference, then paste its transcript or the strategy rules below.</p>
          </div>
          <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 600 }}>YouTube video URL (optional)
            <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." style={field} />
          </label>
          <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 600 }}>Transcript or strategy explanation
            <textarea value={transcript} onChange={e => setTranscript(e.target.value)} rows={8} placeholder="Paste the transcript, subtitles, or explain the strategy rules here…" style={{ ...field, resize: "vertical", lineHeight: 1.55 }} />
          </label>
          {error && <p role="alert" style={{ color: "#a84f45", fontSize: 13, margin: 0 }}>{error}</p>}
          <button disabled={loading} type="submit" style={{ border: 0, borderRadius: 12, padding: "13px 18px", background: "#55765d", color: "white", fontWeight: 700, fontSize: 14, cursor: loading ? "wait" : "pointer", opacity: loading ? .65 : 1 }}>
            {loading ? "Analyzing strategy…" : "Analyze strategy"}
          </button>
          <p style={{ color: "var(--muted, #a1a1aa)", fontSize: 11, margin: 0 }}>Vortex does not automatically download or extract YouTube videos. Only submit transcripts or content you are allowed to use.</p>
        </form>

        {analysis && <section style={{ ...panel, marginTop: 18 }}>
          <div style={{ color: "#55765d", fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>ANALYSIS COMPLETE · REVIEW REQUIRED</div>
          <h2 style={{ fontSize: 22, margin: "10px 0" }}>Strategy breakdown</h2>
          <p style={{ lineHeight: 1.65, color: "var(--muted, #647064)" }}>{analysis.summary}</p>
          {([["Rules", analysis.rules], ["Indicators", analysis.indicators], ["Entry conditions", analysis.entries], ["Exit conditions", analysis.exits], ["Risks and missing details", analysis.risks]] as [string, string[]][]).map(([heading, items]) => (
            <div key={heading} style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: 15, marginBottom: 8 }}>{heading}</h3>
              {items?.length ? <ul style={{ paddingLeft: 20, margin: 0, lineHeight: 1.7, color: "var(--muted, #c1c1ca)" }}>{items.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p style={{ color: "var(--muted, #a1a1aa)", fontSize: 13 }}>Not specified in the supplied material.</p>}
            </div>
          ))}
          <p style={{ borderTop: "1px solid var(--border, #30313b)", paddingTop: 14, marginTop: 20, color: "#8a7040", fontSize: 12 }}>This is an interpretation of the supplied text, not verified trading performance or financial advice. Confirm every rule before backtesting.</p>
        </section>}
      </div>
    </main>
  );
}
