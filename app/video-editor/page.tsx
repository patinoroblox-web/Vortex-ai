"use client";

import { useMemo, useRef, useState } from "react";
import "./video-editor.css";

type Clip = { id: number; name: string; src: string; duration: number; start: number; color: string };
type TrackText = { id: number; text: string; start: number; duration: number };

export default function VideoEditorPage() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [texts, setTexts] = useState<TrackText[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [playhead, setPlayhead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [caption, setCaption] = useState("Your caption here");
  const [projectName, setProjectName] = useState("Untitled project");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaName, setMediaName] = useState("");
  const [notice, setNotice] = useState("Import a video to start editing.");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const currentClip = clips.find(c => c.id === selected) ?? clips[0];
  const duration = Math.max(30, ...clips.map(c => c.start + c.duration), ...texts.map(t => t.start + t.duration));
  const selectedText = texts.find(t => t.id === selected);
  const ruler = useMemo(() => Array.from({length: Math.ceil(duration / 5) + 1}, (_, i) => i * 5), [duration]);

  function addFiles(files: FileList | null) {
    if (!files) return;
    const next = Array.from(files).filter(f => f.type.startsWith("video/") || f.type.startsWith("audio/"));
    if (!next.length) { setNotice("Choose a video or audio file."); return; }
    const added = next.map((file, i) => {
      const src = URL.createObjectURL(file);
      const id = Date.now() + i;
      return { id, name: file.name, src, duration: 8, start: clips.length ? Math.max(...clips.map(c => c.start + c.duration)) : 0, color: ["#4f67bb","#8b5fbf","#327e86","#a56a49"][i % 4] };
    });
    setClips(old => [...old, ...added]);
    setSelected(added[0].id);
    setMediaUrl(added[0].src);
    setMediaName(added[0].name);
    setNotice("Media added. Select a clip to edit its timing.");
  }

  function chooseClip(clip: Clip) {
    setSelected(clip.id); setMediaUrl(clip.src); setMediaName(clip.name); setPlayhead(clip.start);
    if (videoRef.current) { videoRef.current.src = clip.src; videoRef.current.currentTime = 0; }
  }

  function updateClip(id: number, patch: Partial<Clip>) {
    setClips(old => old.map(c => c.id === id ? {...c, ...patch} : c));
  }

  function moveClip(id: number, direction: -1 | 1) {
    setClips(old => {
      const index = old.findIndex(c => c.id === id), target = index + direction;
      if (index < 0 || target < 0 || target >= old.length) return old;
      const copy = [...old]; [copy[index], copy[target]] = [copy[target], copy[index]];
      let cursor = 0;
      return copy.map(c => { const moved = {...c, start: cursor}; cursor += c.duration; return moved; });
    });
  }

  function splitCurrentClip() {
    if (!currentClip) { setNotice("Select a clip before splitting."); return; }
    const cut = playhead - currentClip.start;
    if (cut < 0.5 || currentClip.duration - cut < 0.5) {
      setNotice("Move the playhead at least 0.5 seconds inside the selected clip.");
      return;
    }
    const right = { ...currentClip, id: Date.now(), name: currentClip.name + " (split)", start: playhead, duration: currentClip.duration - cut };
    updateClip(currentClip.id, { duration: cut });
    setClips(old => [...old, right].sort((a,b) => a.start - b.start));
    setNotice("Clip split at the playhead. Both pieces can be moved independently.");
  }

  function duplicateCurrentClip() {
    if (!currentClip) return;
    const copy = { ...currentClip, id: Date.now(), name: currentClip.name + " copy", start: currentClip.start + currentClip.duration };
    setClips(old => [...old, copy]);
    setSelected(copy.id);
    setNotice("Clip duplicated after the original.");
  }

  function dropClip(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const id = Number(event.dataTransfer.getData("text/vortex-clip"));
    const lane = event.currentTarget.getBoundingClientRect();
    const nextStart = Math.max(0, Math.round(((event.clientX - lane.left) / (12 * zoom)) * 10) / 10);
    if (id) {
      updateClip(id, { start: nextStart });
      setNotice("Clip repositioned on the timeline.");
    }
  }

  function addCaption() {
    if (!caption.trim()) return;
    const item = {id: Date.now(), text: caption.trim(), start: playhead, duration: 4};
    setTexts(old => [...old, item]); setSelected(item.id); setNotice("Caption added to the text track.");
  }

  function seek(value: number) {
    setPlayhead(value);
    const active = clips.find(c => value >= c.start && value <= c.start + c.duration);
    if (active && active.id !== selected) chooseClip(active);
    if (videoRef.current) videoRef.current.currentTime = Math.max(0, value - (active?.start ?? 0));
  }

  function togglePlay() {
    if (!videoRef.current || !mediaUrl) { setNotice("Import a video clip before playback."); return; }
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { void videoRef.current.play().then(() => setPlaying(true)).catch(() => setNotice("This video format could not be previewed in your browser.")); }
  }

  function downloadProject() {
    const data = {projectName, duration, clips: clips.map(({id,name,duration,start}) => ({id,name,duration,start})), captions: texts};
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href=url; a.download="vortex-edit-project.json"; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <main className="ve-shell ve-editor-shell">
      <aside className="ve-sidebar">
        <a href="/" className="ve-brand"><span>v</span> vortex</a><div className="ve-side-label">WORKSPACE</div>
        <a href="/" className="ve-nav">▤ <span>Conversations</span></a><a href="/youtube-studio" className="ve-nav">▶ <span>YouTube Studio</span></a><a href="/facebook-studio" className="ve-nav">◎ <span>Facebook Studio</span></a><a href="/trading-lab" className="ve-nav">↗ <span>Trading Lab</span></a><a href="/video-editor" className="ve-nav ve-current">▣ <span>AI Video Editor</span><i>EDIT</i></a>
        <div className="ve-sidebar-bottom"><span className="ve-status-dot"/> Local editing workspace</div>
      </aside>
      <section className="ve-main ve-editor-main">
        <header className="ve-top ve-editor-top"><div><span>VORTEX CREATIVE / EDITOR</span><input aria-label="Project name" value={projectName} onChange={e=>setProjectName(e.target.value)}/></div><div className="ve-top-actions"><span className="ve-save-state">● Project on this device</span><button className="ve-export" onClick={downloadProject}>Save project</button><a href="/">Exit editor</a></div></header>
        <div className="ve-editor-workspace">
          <section className="ve-preview-column">
            <div className="ve-preview-head"><b>PLAYER</b><span>{mediaName || "Preview monitor"}</span><span className="ve-preview-resolution">FIT · 9:16</span></div>
            <div className="ve-preview-stage">
              {mediaUrl ? <video ref={videoRef} src={mediaUrl} onTimeUpdate={e=>{const v=e.currentTarget; if(currentClip) setPlayhead(currentClip.start+v.currentTime);}} onEnded={()=>setPlaying(false)} playsInline /> : <div className="ve-preview-placeholder"><div className="ve-placeholder-mark">V</div><b>Your video preview</b><span>Import footage to see it here</span><button onClick={()=>fileRef.current?.click()}>＋ Import media</button></div>}
              {texts.filter(t=>t.start<=playhead && t.start+t.duration>=playhead).map(t=><div className="ve-preview-caption" key={t.id}>{t.text}</div>)}
            </div>
            <div className="ve-player-controls"><button onClick={()=>seek(0)} title="Go to start">|◀</button><button className="ve-play" onClick={togglePlay}>{playing?"Ⅱ":"▶"}</button><button onClick={()=>seek(Math.min(duration,playhead+5))}>▶|</button><span>{playhead.toFixed(1)}s / {duration.toFixed(0)}s</span><input aria-label="Playback position" type="range" min="0" max={duration} step=".1" value={Math.min(playhead,duration)} onChange={e=>seek(Number(e.target.value))}/></div>
            <div className="ve-tools-strip"><button onClick={()=>fileRef.current?.click()}>＋ Import</button><button onClick={addCaption}>T Add text</button><button onClick={splitCurrentClip}>✂ Split at playhead</button><button onClick={duplicateCurrentClip}>▣ Duplicate</button><button onClick={()=>currentClip && moveClip(currentClip.id,-1)}>↤ Move left</button><button onClick={()=>currentClip && moveClip(currentClip.id,1)}>Move right ↦</button></div>
          </section>
          <aside className="ve-inspector">
            <div className="ve-inspector-tabs"><b>EDIT</b><span>DETAILS</span></div>
            {selectedText ? <><div className="ve-inspector-title">Text layer</div><label className="ve-label">CAPTION</label><textarea value={selectedText.text} onChange={e=>setTexts(old=>old.map(t=>t.id===selectedText.id?{...t,text:e.target.value}:t))}/><label className="ve-label">START TIME · SEC</label><input type="number" min="0" value={selectedText.start} onChange={e=>setTexts(old=>old.map(t=>t.id===selectedText.id?{...t,start:Number(e.target.value)}:t))}/><label className="ve-label">DURATION · SEC</label><input type="number" min=".5" value={selectedText.duration} onChange={e=>setTexts(old=>old.map(t=>t.id===selectedText.id?{...t,duration:Math.max(.5,Number(e.target.value))}:t))}/><button className="ve-danger" onClick={()=>{setTexts(old=>old.filter(t=>t.id!==selectedText.id));setSelected(null)}}>Delete text layer</button></> : currentClip ? <><div className="ve-inspector-title">Clip properties</div><div className="ve-property-name">{currentClip.name}</div><label className="ve-label">TIMELINE POSITION · SEC</label><input type="number" min="0" value={currentClip.start} onChange={e=>updateClip(currentClip.id,{start:Math.max(0,Number(e.target.value))})}/><label className="ve-label">CLIP LENGTH · SEC</label><input type="number" min=".5" step=".5" value={currentClip.duration} onChange={e=>updateClip(currentClip.id,{duration:Math.max(.5,Number(e.target.value))})}/><button className="ve-danger" onClick={()=>{setClips(old=>old.filter(c=>c.id!==currentClip.id));setSelected(null);setMediaUrl("");setMediaName("");setNotice("Clip removed from timeline.")}}>Remove clip</button></> : <div className="ve-inspector-empty">Select a clip or text layer in the timeline to edit its properties.</div>}
            <div className="ve-inspector-divider"/><div className="ve-inspector-title">Add caption</div><textarea value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Type a title or subtitle..."/><button className="ve-secondary" onClick={addCaption}>＋ Add to text track</button>
            <div className="ve-notice">{notice}</div>
          </aside>
        </div>
        <section className="ve-timeline-panel">
          <div className="ve-timeline-toolbar"><div><b>TIMELINE</b><span>{clips.length} video · {texts.length} text layers</span></div><div className="ve-timeline-actions"><button onClick={()=>fileRef.current?.click()}>＋ Add media</button><label>Zoom <input type="range" min=".6" max="2.2" step=".1" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label></div></div>
          <div className="ve-timeline-scroll">
            <div className="ve-ruler"><div className="ve-track-label">TIME</div><div className="ve-ruler-scale">{ruler.map(t=><span key={t} style={{left:(t*zoom*12)+"px"}}>{t}s</span>)}</div></div>
            <div className="ve-track-row"><div className="ve-track-label"><b>VIDEO</b><small>▣</small></div><div className="ve-track-lane" onDragOver={e=>e.preventDefault()} onDrop={dropClip}>{clips.map((clip,i)=><button key={clip.id} draggable onDragStart={e=>e.dataTransfer.setData("text/vortex-clip",String(clip.id))} className={"ve-timeline-clip "+(selected===clip.id?"ve-clip-selected":"")} style={{left:clip.start*zoom*12,width:Math.max(62,clip.duration*zoom*12),background:clip.color}} onClick={()=>chooseClip(clip)} title="Tap to select · Drag to reposition"><span>⠿ {clip.name}</span><small>{clip.duration.toFixed(1)}s</small><i>{i+1}</i></button>)}</div></div>
            <div className="ve-track-row"><div className="ve-track-label"><b>TEXT</b><small>T</small></div><div className="ve-track-lane">{texts.map(t=><button key={t.id} className={"ve-timeline-text "+(selected===t.id?"ve-clip-selected":"")} style={{left:t.start*zoom*12,width:Math.max(55,t.duration*zoom*12)}} onClick={()=>{setSelected(t.id);setPlayhead(t.start)}}>T · {t.text}</button>)}</div></div>
            <div className="ve-track-row"><div className="ve-track-label"><b>AUDIO</b><small>♫</small></div><div className="ve-track-lane"><div className="ve-audio-empty">Import an audio file to add a soundtrack</div></div></div>
            <div className="ve-playhead" style={{left:"142px",transform:`translateX(${playhead*zoom*12}px)`}}><span/><i/></div>
          </div>
          <div className="ve-timeline-footer"><span>Drag clips to reposition · Split, duplicate, and fine-tune in the inspector</span><span>{notice}</span></div>
        </section>
        <input ref={fileRef} type="file" accept="video/*,audio/*" multiple hidden onChange={e=>addFiles(e.target.files)}/>
        <footer className="ve-footer"><span>VORTEX AI TECHNOLOGIES</span><span>CapCut-inspired editing workspace · Browser preview</span></footer>
      </section>
    </main>
  );
}
