"use client";

import { useMemo, useState } from "react";
import "./video-editor.css";

type Scene = { title: string; visual: string; narration: string; duration: number };

export default function VideoEditorPage() {
  const [idea, setIdea] = useState("");
  const [platform, setPlatform] = useState("TikTok / Reels / Shorts");
  const [style, setStyle] = useState("3D animated");
  const [length, setLength] = useState("60 seconds");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [copied, setCopied] = useState(false);

  const total = useMemo(() => scenes.reduce((sum, scene) => sum + scene.duration, 0), [scenes]);

  function buildStoryboard() {
    if (!idea.trim()) return;
    const count = length === "30 seconds" ? 4 : length === "60 seconds" ? 8 : 12;
    const duration = Number(length.split(" ")[0]) / count;
    const beats = [
      ["The hook", "Open with a striking close-up and an unexpected visual that makes viewers stop scrolling."],
      ["Set the scene", "Reveal the setting, introduce the main subject, and establish the visual mood."],
      ["The first turn", "Show the first important action or discovery with a clear camera move."],
      ["Build tension", "Increase pace, add environmental movement, and make the stakes feel clear."],
      ["The big moment", "Deliver the most visually memorable moment with dynamic framing."],
      ["The reveal", "Show the consequence or surprising detail; keep the subject consistent."],
      ["The payoff", "Resolve the central question with a satisfying final visual."],
      ["The close", "End on a clean final image with space for a short call to action."]
    ];
    const generated = Array.from({ length: count }, (_, index) => {
      const beat = beats[index % beats.length];
      return {
        title: beat[0],
        visual: `${style} video. Story concept: ${idea.trim()}. Scene ${index + 1}: ${beat[1]} Consistent characters, detailed environment, cinematic lighting, smooth motion, vertical 9:16 composition, no embedded text.`,
        narration: index === 0 ? `You won't believe what happens in this story: ${idea.trim()}.` : index === count - 1 ? "Follow for more stories and videos." : `Continue the story: ${beat[1]}`,
        duration
      };
    });
    setScenes(generated);
  }

  function exportBrief() {
    const content = [
      "VORTEX AI VIDEO EDITOR — PRODUCTION BRIEF",
      `Concept: ${idea}`, `Platform: ${platform}`, `Visual style: ${style}`,
      `Target length: ${length}`, "",
      ...scenes.map((scene, i) => [
        `SCENE ${i + 1} — ${scene.title} (${scene.duration}s)`,
        `VISUAL PROMPT: ${scene.visual}`, `VOICEOVER: ${scene.narration}`, ""
      ].join("\n"))
    ].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "vortex-video-production-brief.txt"; a.click();
    URL.revokeObjectURL(url);
  }

  async function copyPrompt(prompt: string) {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); window.setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); }
  }

  return (
    <main className="ve-shell">
      <aside className="ve-sidebar">
        <a href="/" className="ve-brand"><span>v</span> vortex</a>
        <div className="ve-side-label">WORKSPACE</div>
        <a href="/" className="ve-nav">▤ <span>Conversations</span></a>
        <a href="/youtube-studio" className="ve-nav">▶ <span>YouTube Studio</span></a>
        <a href="/facebook-studio" className="ve-nav">◎ <span>Facebook Studio</span></a>
        <a href="/trading-lab" className="ve-nav">↗ <span>Trading Lab</span></a>
        <a href="/video-editor" className="ve-nav ve-current">▣ <span>AI Video Editor</span><i>NEW</i></a>
        <div className="ve-sidebar-bottom"><span className="ve-status-dot" /> Studio workspace</div>
      </aside>
      <section className="ve-main">
        <header className="ve-top"><div><span>VORTEX CREATIVE</span><h1>AI Video Editor</h1></div><a href="/">← Back to Vortex</a></header>
        <section className="ve-hero">
          <div className="ve-hero-copy"><div className="ve-eyebrow"><span className="ve-live-dot" /> CREATIVE STUDIO</div><h2>From a spark<br />to a <em>story.</em></h2><p>Plan short-form videos, shape every scene, and prepare a production brief from one workspace.</p><div className="ve-hero-tags"><span>✦ Storyboards</span><span>◉ Scene prompts</span><span>♫ Voiceover</span></div></div>
          <div className="ve-orb-art" aria-hidden="true"><div className="ve-orb-ring ring-one"/><div className="ve-orb-ring ring-two"/><div className="ve-orb"><span>V</span></div><b className="ve-float-card card-a">✦ <small>STORY</small></b><b className="ve-float-card card-b">▶ <small>SCENE</small></b><b className="ve-float-card card-c">♫ <small>AUDIO</small></b></div>
        </section>
        <div className="ve-content-grid">
          <section className="ve-panel ve-create">
            <div className="ve-panel-heading"><div><span className="ve-step">01 / BRIEF</span><h3>What are we creating?</h3><p>Describe the video idea. Vortex will turn it into a scene-by-scene planning brief.</p></div><span className="ve-heading-icon">✎</span></div>
            <label className="ve-label" htmlFor="ve-idea">VIDEO IDEA</label>
            <textarea id="ve-idea" value={idea} onChange={e => setIdea(e.target.value)} placeholder="Example: A tiny astronaut discovers a glowing underwater city..." rows={4}/>
            <div className="ve-options">
              <label><span className="ve-label">PUBLISH TO</span><select value={platform} onChange={e => setPlatform(e.target.value)}><option>TikTok / Reels / Shorts</option><option>YouTube landscape</option><option>Facebook video</option><option>Square social video</option></select></label>
              <label><span className="ve-label">VISUAL STYLE</span><select value={style} onChange={e => setStyle(e.target.value)}><option>3D animated</option><option>Photorealistic cinematic</option><option>2D illustrated comic</option><option>3D cartoon / family animation</option><option>Documentary</option></select></label>
              <label className="ve-length"><span className="ve-label">VIDEO LENGTH</span><select value={length} onChange={e => setLength(e.target.value)}><option>30 seconds</option><option>60 seconds</option><option>90 seconds</option></select></label>
            </div>
            <button className="ve-primary" onClick={buildStoryboard} disabled={!idea.trim()}>✦ Build my storyboard <span>→</span></button>
            <p className="ve-disclaimer">Storyboard planning is available now. AI media generation and automatic MP4 rendering are not connected yet.</p>
          </section>
          <section className="ve-panel ve-pipeline">
            <div className="ve-panel-heading"><div><span className="ve-step">02 / WORKFLOW</span><h3>Production pipeline</h3><p>Your planned video moves through these stages.</p></div></div>
            <div className="ve-pipeline-list">
              {[
                ["01","Script & story","Build the hook, beats and ending","✎"],
                ["02","Scene creation","Prepare visual prompts per shot","▧"],
                ["03","Voice & sound","Plan narration, music and effects","♫"],
                ["04","Edit & captions","Arrange clips, transitions and subtitles","▤"],
                ["05","Export","Prepare a platform-ready MP4","↗"]
              ].map((item, i) => <div className="ve-pipeline-step" key={item[0]}><span className="ve-pipeline-icon">{item[3]}</span><div><b>{item[1]}</b><small>{item[2]}</small></div><span className="ve-pipeline-number">{item[0]}</span>{i < 4 && <span className="ve-pipeline-line"/>}</div>)}
            </div>
          </section>
        </div>
        <section className="ve-scenes">
          <div className="ve-scenes-head"><div><span className="ve-step">03 / STORYBOARD</span><h3>Your scene timeline</h3><p>{scenes.length ? `${scenes.length} scenes · ${total} seconds · ${platform}` : "Your scenes will appear here after you build a storyboard."}</p></div>{scenes.length > 0 && <button className="ve-export" onClick={exportBrief}>↓ Export production brief</button>}</div>
          {scenes.length === 0 ? <div className="ve-empty"><div className="ve-empty-icon">▧</div><b>Your timeline is waiting</b><span>Add an idea above to create your first storyboard.</span></div> : <div className="ve-scene-grid">{scenes.map((scene, index) => <article className="ve-scene-card" key={index}><div className="ve-scene-visual"><span>SCENE {String(index + 1).padStart(2,"0")}</span><b>{["✦","◈","⌁","◉","✧","▧","✺","↗"][index % 8]}</b><small>{scene.duration}s</small></div><div className="ve-scene-body"><h4>{scene.title}</h4><p>{scene.visual}</p><div className="ve-voice"><span>♫ VOICEOVER</span>{scene.narration}</div><button onClick={() => copyPrompt(scene.visual)}>Copy scene prompt ↗</button></div></article>)}</div>}
        </section>
        <footer className="ve-footer"><span>VORTEX AI TECHNOLOGIES</span><span>{copied ? "Prompt copied" : "Made for creators · Mobile friendly"}</span></footer>
      </section>
    </main>
  );
}
