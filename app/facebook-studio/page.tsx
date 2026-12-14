"use client";

import { useMemo, useState } from "react";
import "./facebook.css";

type Draft = { id: number; title: string; channel: string; status: string; date: string; body: string };

const initialDrafts: Draft[] = [
  { id: 1, title: "A little reminder to keep going", channel: "Facebook Page", status: "Scheduled", date: "Today · 7:30 PM", body: "Small steps still move you forward. Keep showing up." },
  { id: 2, title: "Behind the scenes: new product", channel: "Facebook Page", status: "Draft", date: "Not scheduled", body: "A first look at what we've been working on." },
  { id: 3, title: "Weekend community question", channel: "Facebook Page", status: "Needs review", date: "Tomorrow · 10:00 AM", body: "What's one thing you're looking forward to this weekend?" },
];

const nav = [
  ["Overview", "⌂"], ["Create content", "✎"], ["Calendar", "▦"], ["Reels & video", "▶"], ["Inbox", "✉"], ["Insights", "⌁"], ["Automations", "⟳"]
];

export default function FacebookStudio() {
  const [active, setActive] = useState("Overview");
  const [drafts, setDrafts] = useState(initialDrafts);
  const [topic, setTopic] = useState("");
  const [caption, setCaption] = useState("");
  const [notice, setNotice] = useState("");
  const [connected, setConnected] = useState(false);
  const [goal, setGoal] = useState("Grow engagement");
  const [busy, setBusy] = useState(false);

  const scheduled = useMemo(() => drafts.filter(d => d.status === "Scheduled").length, [drafts]);

  function generate() {
    if (!topic.trim()) { setNotice("Add a topic first."); return; }
    setBusy(true);
    const subject = topic.trim().replace(/[.!?]+$/, "");
    setCaption(`Here's something worth sharing: ${subject}.\n\nEvery small step counts. What do you think? Share your thoughts below.\n\n#Community #DailyInspiration`);
    setBusy(false);
    setNotice("Draft generated. Review it before publishing.");
  }

  function saveDraft() {
    if (!caption.trim()) { setNotice("Create or write a caption first."); return; }
    setDrafts(current => [{ id: Date.now(), title: topic.trim() || "New Facebook post", channel: "Facebook Page", status: "Draft", date: "Not scheduled", body: caption }, ...current]);
    setNotice("Saved to your draft list.");
    setActive("Overview");
  }

  function scheduleDraft(id: number) {
    setDrafts(current => current.map(d => d.id === id ? { ...d, status: "Scheduled", date: "Tomorrow · 9:00 AM" } : d));
    setNotice("Added to the demo schedule. Facebook publishing is not connected yet.");
  }

  return (
    <main className="fb-shell">
      <aside className="fb-sidebar">
        <a href="/" className="fb-brand"><span className="fb-logo">v</span><span>vortex<span className="fb-brand-sub">SOCIAL STUDIO</span></span></a>
        <div className="fb-workspace-label">WORKSPACE</div>
        {nav.map(([label, icon]) => <button key={label} onClick={() => setActive(label)} className={`fb-nav ${active === label ? "selected" : ""}`}><span>{icon}</span>{label}{label === "Inbox" && <i>3</i>}</button>)}
        <div className="fb-sidebar-bottom">
          <div className="fb-plan"><span className="fb-plan-dot"/> Workspace preview <small>Connect a Page to unlock publishing</small></div>
          <a href="/" className="fb-back">← Back to Vortex</a>
        </div>
      </aside>

      <section className="fb-main">
        <header className="fb-top">
          <div><span className="fb-crumb">Workspace /</span> <strong>{active}</strong></div>
          <div className="fb-top-right"><span className="fb-status"><i/> Demo workspace</span><button className="fb-connect" onClick={() => setNotice("Facebook connection needs Meta OAuth setup and your approval in the official Facebook login window.")}>Connect Facebook Page</button></div>
        </header>

        <div className="fb-content">
          <div className="fb-heading-row">
            <div><div className="fb-eyebrow">YOUR SOCIAL WORKSPACE</div><h1>{active === "Overview" ? "Make every post count." : active}</h1><p>Plan, create and understand your Facebook content from one calm workspace.</p></div>
            <button className="fb-primary" onClick={() => setActive("Create content")}>＋ Create content</button>
          </div>

          {active === "Overview" && <>
            <div className="fb-hero">
              <div><span className="fb-hero-tag">VORTEX SOCIAL ENGINE</span><h2>Your content workflow,<br/>connected in one place.</h2><p>Turn an idea into a polished post, prepare a Reel, review your calendar and learn what your audience responds to.</p><button onClick={() => setActive("Create content")}>Create your first post <span>→</span></button></div>
              <div className="fb-orbit"><div className="fb-orbit-core">v</div><span className="orbit-node node-one">✎</span><span className="orbit-node node-two">▶</span><span className="orbit-node node-three">⌁</span><span className="orbit-node node-four">⟳</span></div>
            </div>
            <div className="fb-metrics">
              <div className="fb-metric"><span>CONTENT DRAFTS</span><strong>{drafts.filter(d => d.status === "Draft").length.toString().padStart(2,"0")}</strong><small>Ready for review</small></div>
              <div className="fb-metric"><span>SCHEDULED POSTS</span><strong>{scheduled.toString().padStart(2,"0")}</strong><small>In your demo calendar</small></div>
              <div className="fb-metric"><span>CHANNELS</span><strong>{connected ? "01" : "00"}</strong><small>{connected ? "Page connected" : "No Page connected"}</small></div>
              <div className="fb-metric"><span>WORKFLOWS</span><strong>04</strong><small>Automation templates</small></div>
            </div>
            <div className="fb-section-head"><div><h3>Content pipeline</h3><p>Keep every idea moving toward publication.</p></div><button onClick={() => setActive("Calendar")}>Open calendar →</button></div>
            <div className="fb-table">
              <div className="fb-table-head"><span>POST</span><span>CHANNEL</span><span>STATUS</span><span>WHEN</span><span/></div>
              {drafts.map(d => <div className="fb-table-row" key={d.id}><div className="fb-post-title"><span className="fb-post-icon">▤</span><strong>{d.title}</strong></div><span>{d.channel}</span><span><b className={`fb-pill ${d.status.toLowerCase().replaceAll(" ","-")}`}>{d.status}</b></span><span>{d.date}</span><button onClick={() => d.status !== "Scheduled" && scheduleDraft(d.id)}>{d.status === "Scheduled" ? "•••" : "Schedule"}</button></div>)}
            </div>
            <div className="fb-section-head automation-head"><div><h3>Automation shortcuts</h3><p>Useful workflows for a consistent posting rhythm.</p></div></div>
            <div className="fb-shortcuts">
              {[
                ["✦","Idea to post","Generate a caption and post concept from one topic.","Create content"],
                ["▶","Reel production","Plan a short-form video with a hook and scene list.","Reels & video"],
                ["▦","Weekly planner","Organize drafts into a simple publishing calendar.","Calendar"],
                ["⌁","Performance review","Turn engagement data into next-step ideas.","Insights"]
              ].map(([icon,title,desc,target]) => <button className="fb-shortcut" key={title} onClick={() => setActive(target)}><span>{icon}</span><strong>{title}</strong><small>{desc}</small><i>→</i></button>)}
            </div>
          </>}

          {active === "Create content" && <div className="fb-create-grid">
            <section className="fb-panel"><div className="fb-panel-title"><span>01 / CONTENT BRIEF</span><h2>Start with an idea.</h2><p>Tell Vortex what you want your audience to see.</p></div><label>What is your post about?</label><textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. A new product launch, a weekend reminder, a behind-the-scenes story…" rows={4}/><label>Primary goal</label><select value={goal} onChange={e => setGoal(e.target.value)}><option>Grow engagement</option><option>Promote a product</option><option>Build community</option><option>Share information</option></select><button className="fb-primary full" onClick={generate} disabled={busy}>{busy ? "Creating…" : "✦ Generate caption"}</button><small className="fb-note">This creates an editable starting draft. Review claims, images and links before publishing.</small></section>
            <section className="fb-panel fb-preview-panel"><div className="fb-panel-title"><span>02 / POST PREVIEW</span><h2>Make it yours.</h2><p>Edit the caption before saving it to your drafts.</p></div><div className="fb-preview"><div className="fb-preview-head"><span className="fb-preview-avatar">v</span><div><strong>Your Facebook Page</strong><small>Preview · Just now</small></div><span>•••</span></div><textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Your generated caption will appear here…" rows={9}/><div className="fb-preview-foot">♡ Like　　◯ Comment　　↗ Share</div></div><button className="fb-primary full" onClick={saveDraft}>Save to drafts</button></section>
          </div>}

          {active === "Calendar" && <div className="fb-panel"><div className="fb-panel-title"><span>PLANNING</span><h2>Your publishing calendar.</h2><p>Upcoming items currently shown in this local preview.</p></div><div className="fb-calendar-grid">{["MON","TUE","WED","THU","FRI","SAT","SUN"].map((d,i)=><div className="fb-day" key={d}><b>{d}</b><strong>{14+i}</strong>{i===0&&<small>Post idea</small>}{i===2&&<small>Scheduled post</small>}</div>)}</div><div className="fb-note">Connect a Facebook Page through Meta's official authorization flow before enabling real scheduling and publishing.</div></div>}

          {active === "Reels & video" && <div className="fb-feature-grid"><div className="fb-panel"><span className="fb-feature-icon">▶</span><h2>Reels production desk</h2><p>Turn a topic into a short video brief with a hook, scene-by-scene script, on-screen text and caption.</p><textarea rows={3} placeholder="Describe the Reel you want to make…"/><button className="fb-primary full" onClick={() => setNotice("Reel brief workspace is ready for the video-generation integration.")}>Build Reel brief</button></div><div className="fb-panel"><span className="fb-feature-icon">◇</span><h2>3D creative lab</h2><p>Plan original 3D characters, product visuals, animation scenes and edits for standout social content.</p><div className="fb-chip-row"><span>Character creator</span><span>Product visuals</span><span>Animation</span><span>3D editing</span></div><button className="fb-secondary full" onClick={() => setNotice("3D generation requires an available rendering engine and may have usage costs.")}>Open creative workflow</button></div></div>}

          {active === "Inbox" && <div className="fb-panel"><div className="fb-panel-title"><span>COMMUNITY</span><h2>One place for conversations.</h2><p>Prepare a reply workflow for comments and messages on connected Pages.</p></div><div className="fb-empty"><span>✉</span><strong>Connect a Facebook Page to load conversations.</strong><small>Vortex will only read and respond to messages after the required Meta permissions are granted.</small><button className="fb-connect" onClick={() => setNotice("Meta OAuth setup is required before reading or replying to messages.")}>Set up Page connection</button></div></div>}

          {active === "Insights" && <div className="fb-panel"><div className="fb-panel-title"><span>PERFORMANCE</span><h2>Learn what your audience likes.</h2><p>Analytics will appear here after a Facebook Page is connected and grants insights access.</p></div><div className="fb-insight-placeholders"><div><small>REACH</small><strong>—</strong><span>Waiting for Page data</span></div><div><small>ENGAGEMENT</small><strong>—</strong><span>Waiting for Page data</span></div><div><small>FOLLOWERS</small><strong>—</strong><span>Waiting for Page data</span></div></div></div>}

          {active === "Automations" && <div className="fb-panel"><div className="fb-panel-title"><span>WORKFLOW BUILDER</span><h2>Build a repeatable system.</h2><p>Automation recipes are prepared as safe, review-first workflows.</p></div><div className="fb-automation-list">{[["Daily idea generator","Create a fresh post idea from your content themes."],["Weekly content planner","Turn ideas into a seven-day publishing plan."],["Reel script assistant","Generate hooks, scenes, voiceover and captions."],["Performance digest","Summarize Page insights and suggest experiments."]].map(([t,d],i)=><div key={t}><span className="fb-auto-num">0{i+1}</span><section><strong>{t}</strong><small>{d}</small></section><b className="fb-pill draft">Ready to configure</b><button onClick={() => setNotice("Workflow template selected. Connect the required accounts and review permissions to activate it.")}>Configure</button></div>)}</div></div>}
        </div>
        <footer className="fb-footer">VORTEX SOCIAL STUDIO <span>·</span> Human review stays in control of publishing.</footer>
      </section>
      {notice && <div className="fb-toast" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}
    </main>
  );
}
