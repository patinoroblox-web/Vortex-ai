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
  ["Overview", "⌂"], ["Create content", "＋"], ["Calendar", "▦"], ["Reels & video", "▷"], ["Inbox", "✉"], ["Insights", "⌁"], ["Automations", "↗"]
] as const;

export default function FacebookStudio() {
  const [active, setActive] = useState("Overview");
  const [drafts, setDrafts] = useState(initialDrafts);
  const [topic, setTopic] = useState("");
  const [caption, setCaption] = useState("");
  const [notice, setNotice] = useState("");
  const [goal, setGoal] = useState("Grow engagement");
  const [mobileNav, setMobileNav] = useState(false);
  const [busy, setBusy] = useState(false);
  const scheduled = useMemo(() => drafts.filter(d => d.status === "Scheduled").length, [drafts]);
  const draftCount = drafts.filter(d => d.status === "Draft").length;

  function generate() {
    if (!topic.trim()) { setNotice("Add a topic first."); return; }
    setBusy(true);
    const subject = topic.trim().replace(/[.!?]+$/, "");
    setCaption(`Here's something worth sharing: ${subject}.\n\nEvery small step counts. What do you think? Share your thoughts below.\n\n#Community #DailyInspiration`);
    setBusy(false);
    setNotice("Your first draft is ready. Give it a quick review.");
  }
  function saveDraft() {
    if (!caption.trim()) { setNotice("Write or generate a caption first."); return; }
    setDrafts(current => [{ id: Date.now(), title: topic.trim() || "New Facebook post", channel: "Facebook Page", status: "Draft", date: "Not scheduled", body: caption }, ...current]);
    setNotice("Saved to your draft list.");
    setActive("Overview");
  }
  function scheduleDraft(id: number) {
    setDrafts(current => current.map(d => d.id === id ? { ...d, status: "Scheduled", date: "Tomorrow · 9:00 AM" } : d));
    setNotice("Added to the sample schedule. Connect Meta to publish for real.");
  }
  const changePage = (name: string) => { setActive(name); setMobileNav(false); };

  return (
    <main className="fb-shell">
      <aside className={`fb-sidebar ${mobileNav ? "fb-sidebar-open" : ""}`}>
        <a href="/" className="fb-brand"><span className="fb-logo">v.</span><span>vortex<span className="fb-brand-sub">SOCIAL DESK</span></span></a>
        <div className="fb-workspace-label">PUBLISHING WORKSPACE</div>
        <div className="fb-page-switch"><span className="fb-page-avatar fb-facebook-3d" aria-label="Facebook logo"><span>f</span></span><span><b>My Facebook Page</b><small>Not connected yet</small></span><span className="fb-chevron">⌄</span></div>
        <div className="fb-nav-label">WORKSPACE</div>
        <nav className="fb-nav-list">{nav.map(([label, icon]) => <button key={label} onClick={() => changePage(label)} className={`fb-nav ${active === label ? "selected" : ""}`}><span className="fb-nav-icon">{icon}</span><span>{label}</span>{label === "Inbox" && <i>3</i>}{label === active && <b className="fb-nav-marker"/>}</button>)}</nav>
        <div className="fb-sidebar-bottom">
          <div className="fb-sidebar-tip"><span className="fb-tip-icon">✳</span><div><b>A steadier rhythm.</b><small>Plan a little. Publish consistently.</small></div></div>
          <a href="/" className="fb-back">← &nbsp; Back to Vortex</a>
          <div className="fb-profile"><span className="fb-profile-avatar">V</span><span><b>Vortex workspace</b><small>Starter workspace</small></span><span className="fb-dots">•••</span></div>
        </div>
      </aside>
      {mobileNav && <button className="fb-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}
      <section className="fb-main">
        <header className="fb-top">
          <div className="fb-top-left"><button className="fb-menu-toggle" onClick={() => setMobileNav(v => !v)} aria-label="Open navigation">☰</button><span className="fb-crumb">Social desk</span><span className="fb-slash">/</span><strong>{active}</strong></div>
          <div className="fb-top-right"><span className="fb-workspace-status"><i/> Preview mode</span><button className="fb-connect" onClick={() => setNotice("Meta connection requires the official Facebook authorization flow and approved permissions.")}>Connect a Page <span>↗</span></button></div>
        </header>
        <div className="fb-content" key={active}>
          <div className="fb-heading-row">
            <div><div className="fb-eyebrow">MONDAY, DECEMBER 14 <span>·</span> YOUR SOCIAL DESK</div><h1>{active === "Overview" ? <>Good work starts<br/><em>with a good plan.</em></> : active}</h1><p>{active === "Overview" ? "A clear view of what’s ready, what’s next, and what needs your attention." : "Everything you need to keep your Facebook content moving."}</p></div>
            <button className="fb-primary" onClick={() => changePage("Create content")}><span>＋</span> New post</button>
          </div>

          {active === "Overview" && <>
            <div className="fb-hero">
              <div className="fb-hero-copy"><div className="fb-hero-kicker"><span/> YOUR NEXT GOOD POST</div><h2>One idea can go<br/>a long way.</h2><p>Shape it into a post, turn it into a Reel, and keep your publishing rhythm in one place.</p><button onClick={() => changePage("Create content")}>Start creating <span>↗</span></button></div>
              <div className="fb-hero-art" aria-hidden="true"><div className="fb-art-sun"/><div className="fb-orbit-scene"><div className="fb-orbit-ring ring-one"/><div className="fb-orbit-ring ring-two"/><div className="fb-orbit-core"><span>V</span></div><i className="fb-orbit-dot dot-one"/><i className="fb-orbit-dot dot-two"/></div><div className="fb-art-card fb-art-card-back"><span>POST IDEA</span><b>Make it<br/>memorable.</b><i>✳</i></div><div className="fb-art-card fb-art-card-front"><div className="fb-art-card-top"><span className="fb-art-avatar">v</span><span>YOUR PAGE</span><i>•••</i></div><div className="fb-art-lines"><i/><i/><i/></div><div className="fb-art-image"><span>✳</span><b>CREATE<br/>SOMETHING<br/>GOOD.</b></div><div className="fb-art-actions">♡ &nbsp; ◯ &nbsp; ↗</div></div><span className="fb-art-sticker">MAKE<br/>WAVES ↗</span></div>
              <div className="fb-hero-foot"><span>01</span><span>IDEA → DRAFT → PUBLISH</span><span>YOUR CREATIVE ROUTINE</span></div>
            </div>
            <section className="fb-creative-showcase"><div className="fb-showcase-heading"><div><span className="fb-overline">THE CREATIVE STUDIO</span><h3>Make the scroll stop.</h3><p>Turn everyday ideas into visuals people remember.</p></div><span className="fb-showcase-tag">DESIGN · MOTION · STORY</span></div><div className="fb-showcase-grid"><article className="fb-showcase-card character-card"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=85" alt="Creative portrait inspiration"/><div className="fb-showcase-shade"/><span className="fb-showcase-index">01 / CHARACTER</span><div className="fb-showcase-caption"><b>Build a character.</b><small>Give your brand a face.</small></div><span className="fb-showcase-orb">✳</span></article><article className="fb-showcase-card product-card"><img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop&q=85" alt="Minimal product photography inspiration"/><div className="fb-showcase-shade"/><span className="fb-showcase-index">02 / PRODUCT</span><div className="fb-showcase-caption"><b>Show it beautifully.</b><small>Make every detail count.</small></div><span className="fb-showcase-orb">◈</span></article><article className="fb-showcase-card motion-card"><img src="https://images.unsplash.com/photo-1531058020387-3be344556be6?w=900&auto=format&fit=crop&q=85" alt="Colorful visual event installation"/><div className="fb-showcase-shade"/><span className="fb-showcase-index">03 / MOTION</span><div className="fb-showcase-caption"><b>Make it move.</b><small>Stories with a little energy.</small></div><span className="fb-showcase-orb">↗</span></article></div></section>
            <div className="fb-overview-grid">
              <section className="fb-stat-panel">
                <div className="fb-section-heading"><div><span className="fb-overline">AT A GLANCE</span><h3>Your content, in motion.</h3></div><span className="fb-today">THIS WEEK</span></div>
                <div className="fb-stats">
                  <div className="fb-stat"><span className="fb-stat-symbol">▤</span><small>DRAFTS</small><strong>{String(draftCount).padStart(2,"0")}</strong><i>Ready to refine</i></div>
                  <div className="fb-stat"><span className="fb-stat-symbol">◷</span><small>SCHEDULED</small><strong>{String(scheduled).padStart(2,"0")}</strong><i>In sample calendar</i></div>
                  <div className="fb-stat"><span className="fb-stat-symbol">◎</span><small>CONNECTED PAGES</small><strong>00</strong><i>Connect to get started</i></div>
                </div>
                <div className="fb-week-strip"><span>YOUR WEEKLY RHYTHM</span><div className="fb-week-bars">{[35,65,46,85,55,26,42].map((h,i)=><div key={i} className={i===3?"today":""}><i style={{height:h+"%"}}/><small>{"MTWTFSS"[i]}</small></div>)}</div><small className="fb-chart-caption">A little consistency goes a long way.</small></div>
              </section>
              <section className="fb-next-panel"><div className="fb-section-heading"><div><span className="fb-overline">UP NEXT</span><h3>Keep the momentum.</h3></div><span className="fb-next-number">02</span></div><div className="fb-next-item"><span className="fb-next-icon">✎</span><div><b>Polish your next draft</b><small>Give your idea a clear hook and a human voice.</small></div><button onClick={() => changePage("Create content")}>↗</button></div><div className="fb-next-item"><span className="fb-next-icon peach">▦</span><div><b>Make room in the calendar</b><small>Choose a time your audience is around.</small></div><button onClick={() => changePage("Calendar")}>↗</button></div><div className="fb-next-note"><span>✳</span> Your best content starts with a real point of view.</div></section>
            </div>
            <div className="fb-section-heading fb-pipeline-heading"><div><span className="fb-overline">THE WORK IN PROGRESS</span><h3>Content pipeline</h3><p>Every post has a place. Keep the good ideas moving.</p></div><button className="fb-text-button" onClick={() => changePage("Calendar")}>View calendar ↗</button></div>
            <div className="fb-table">
              <div className="fb-table-head"><span>CONTENT</span><span>DESTINATION</span><span>STATUS</span><span>PLANNED FOR</span><span/></div>
              {drafts.map((d,i)=><div className="fb-table-row" key={d.id} style={{animationDelay:(i*.06)+"s"}}><div className="fb-post-title"><span className="fb-post-icon">{i===0?"✳":i===1?"▧":"◌"}</span><span><b>{d.title}</b><small>Facebook post · Caption</small></span></div><span>{d.channel}</span><span><b className={`fb-pill ${d.status.toLowerCase().replaceAll(" ","-")}`}>{d.status}</b></span><span>{d.date}</span><button className="fb-row-action" onClick={() => d.status !== "Scheduled" && scheduleDraft(d.id)}>{d.status === "Scheduled" ? "•••" : "Schedule ↗"}</button></div>)}
            </div>
            <div className="fb-bottom-note"><span>✳</span><p><b>Make it yours.</b> Vortex helps with the busywork. Your taste, timing and final say stay yours.</p></div>
          </>}

          {active === "Create content" && <div className="fb-create-grid">
            <section className="fb-panel"><div className="fb-panel-title"><span className="fb-overline">01 — THE BRIEF</span><h2>What are we sharing?</h2><p>Start with a thought, a moment, or something worth telling people about.</p></div><label>YOUR IDEA</label><textarea value={topic} onChange={e=>setTopic(e.target.value)} placeholder="A new product, a behind-the-scenes moment, a useful tip…" rows={5}/><label>WHAT SHOULD THIS POST DO?</label><select value={goal} onChange={e=>setGoal(e.target.value)}><option>Grow engagement</option><option>Promote a product</option><option>Build community</option><option>Share information</option></select><button className="fb-primary fb-wide" onClick={generate} disabled={busy}>{busy?"Putting it together…":"✳  Shape my caption"}</button><small className="fb-note">Your draft is a starting point. Review the details and make it sound like you.</small></section>
            <section className="fb-panel fb-preview-panel"><div className="fb-panel-title"><span className="fb-overline">02 — THE PREVIEW</span><h2>Give it your voice.</h2><p>Read it as your audience would. Make any changes before saving.</p></div><div className="fb-preview"><div className="fb-preview-head"><span className="fb-preview-avatar">f</span><div><b>Your Facebook Page</b><small>Preview · Only you can see this</small></div><span>•••</span></div><textarea value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Your caption will appear here…" rows={9}/><div className="fb-preview-foot">♡ Like <span>◯ Comment</span><span>↗ Share</span></div></div><button className="fb-primary fb-wide" onClick={saveDraft}>Save as draft ↗</button></section>
          </div>}

          {active === "Calendar" && <div className="fb-panel fb-calendar-panel"><div className="fb-panel-title"><span className="fb-overline">YOUR PUBLISHING RHYTHM</span><h2>Make space for good ideas.</h2><p>Sample calendar preview. Real scheduling becomes available after your Page is connected.</p></div><div className="fb-calendar-grid">{["MON","TUE","WED","THU","FRI","SAT","SUN"].map((d,i)=><div className="fb-day" key={d}><b>{d}</b><strong>{14+i}</strong>{i===0&&<small>Post idea</small>}{i===2&&<small>Scheduled post</small>}</div>)}</div><div className="fb-note">Connect your Facebook Page through Meta's official authorization flow before enabling real scheduling and publishing.</div></div>}

          {active === "Reels & video" && <div className="fb-feature-grid"><div className="fb-panel fb-feature-card"><span className="fb-feature-icon">▷</span><span className="fb-overline">SHORT-FORM STORYTELLING</span><h2>Make a Reel worth watching.</h2><p>Build a hook, a scene-by-scene script, on-screen text and a caption before production.</p><textarea rows={3} placeholder="What story should your Reel tell?"/><button className="fb-primary fb-wide" onClick={()=>setNotice("Reel brief saved in this preview. Video generation can be connected next.")}>Build a Reel brief ↗</button></div><div className="fb-panel fb-feature-card fb-creative-card"><span className="fb-feature-icon">✳</span><span className="fb-overline">THE CREATIVE ROOM</span><h2>Go beyond the ordinary.</h2><p>Develop original 3D characters, product visuals, animated scenes and edits for standout social content.</p><div className="fb-chip-row"><span>Character design</span><span>Product visuals</span><span>Animation</span><span>3D editing</span></div><button className="fb-secondary fb-wide" onClick={()=>setNotice("The creative workflow is mapped out. A 3D rendering engine still needs to be connected.")}>Explore creative tools ↗</button></div></div>}

          {active === "Inbox" && <div className="fb-panel fb-empty-panel"><span className="fb-empty-icon">✉</span><span className="fb-overline">COMMUNITY CARE</span><h2>Good conversations matter.</h2><p>Bring comments and messages from your connected Pages into one thoughtful workspace.</p><button className="fb-connect" onClick={()=>setNotice("Meta OAuth setup is required before reading or replying to messages.")}>Set up Page connection ↗</button><small>Vortex only accesses conversations after you grant the required Meta permissions.</small></div>}

          {active === "Insights" && <div className="fb-panel fb-empty-panel"><span className="fb-empty-icon">⌁</span><span className="fb-overline">THE BIGGER PICTURE</span><h2>Know what is resonating.</h2><p>See reach, engagement and audience trends, then turn those signals into better creative decisions.</p><div className="fb-insight-placeholders"><div><small>REACH</small><strong>—</strong><span>Waiting for Page data</span></div><div><small>ENGAGEMENT</small><strong>—</strong><span>Waiting for Page data</span></div><div><small>FOLLOWERS</small><strong>—</strong><span>Waiting for Page data</span></div></div></div>}

          {active === "Automations" && <div className="fb-panel fb-automation-panel"><div className="fb-panel-title"><span className="fb-overline">YOUR REPEATABLE ROUTINES</span><h2>Let the small things run smoothly.</h2><p>Thoughtful workflows that keep the creative work moving. Review before activating.</p></div><div className="fb-automation-list">{[["01","Daily idea journal","A fresh post idea based on your themes."],["02","Weekly publishing plan","Turn a handful of ideas into a balanced week."],["03","Reel script companion","Hooks, scenes, voiceover and captions in one brief."],["04","Performance notes","A digest of what worked and what to try next."]].map(([n,t,d])=><div key={n}><span className="fb-auto-num">{n}</span><section><b>{t}</b><small>{d}</small></section><span className="fb-ready">TEMPLATE</span><button onClick={()=>setNotice("Template selected. Connect the relevant account and review permissions to activate.")}>Set up ↗</button></div>)}</div></div>}
        </div>
        <footer className="fb-footer"><span>VORTEX SOCIAL DESK</span><span>Make good things. Share them well.</span></footer>
      </section>
      {notice && <div className="fb-toast" role="status"><span>{notice}</span><button onClick={()=>setNotice("")}>×</button></div>}
    </main>
  );
}
