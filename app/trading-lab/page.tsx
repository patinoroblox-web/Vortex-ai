"use client";

import { useState, type CSSProperties, type FormEvent } from "react";

type Analysis = { summary: string; rules: string[]; indicators: string[]; entries: string[]; exits: string[]; risks: string[] };
type Backtest = { symbol:string; timeframe:string; candles:number; firstCandle:string; lastCandle:string; signalCount:number; tradeCount:number; wins:number; losses:number; winRate:number; expectancyR:number; profitFactor:number|null; netR:number; maxDrawdownR:number; assumptions:string[]; trades:{direction:string;entryTime:string;exitTime:string;entry:number;stop:number;target:number;exit:number;r:number;outcome:string}[] };

export default function TradingLab() {
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [csv, setCsv] = useState("");
  const [backtest, setBacktest] = useState<Backtest | null>(null);
  const [backtestError, setBacktestError] = useState("");
  const [backtesting, setBacktesting] = useState(false);

  async function runBacktest(event: FormEvent) {
    event.preventDefault();
    setBacktesting(true); setBacktestError(""); setBacktest(null);
    try {
      const response = await fetch("/api/trading/backtest", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({csv}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Backtest failed.");
      setBacktest(data.result);
    } catch (e) { setBacktestError(e instanceof Error ? e.message : "Backtest failed."); }
    finally { setBacktesting(false); }
  }

  async function loadCsvFile(file?: File) {
    if (!file) return;
    setCsv(await file.text());
    setBacktest(null); setBacktestError("");
  }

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

  const field: CSSProperties = { width: "100%", padding: "13px 14px", borderRadius: 12, border: "1px solid #263942", background: "#0b141b", color: "#e8f2f0", font: "inherit", outlineOffset: 2, transition: "border-color .2s, box-shadow .2s" };
  const panel: CSSProperties = { border: "1px solid #1d3038", borderRadius: 18, padding: 22, background: "linear-gradient(145deg, rgba(17,29,37,.97), rgba(11,20,27,.98))", boxShadow: "0 14px 40px rgba(0,0,0,.18)" };

  return (
    <main className="vortex-trading-theme" style={{ minHeight: "100vh", padding: "28px 18px 60px", background: "#080e13", backgroundImage: "radial-gradient(ellipse at 50% -10%, rgba(0,211,149,.13), transparent 48%), linear-gradient(rgba(20,42,48,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(20,42,48,.16) 1px, transparent 1px)", backgroundSize: "auto, 38px 38px, 38px 38px", color: "#e7f0ef", fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif", letterSpacing: "-.01em" }}>
      <style>{`@keyframes vortexPulse{0%,100%{opacity:.65;transform:scale(.96)}50%{opacity:1;transform:scale(1.08)}} @keyframes vortexRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}} .vortex-trading-theme h1,.vortex-trading-theme h2,.vortex-trading-theme h3{font-family:Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.045em;font-weight:750}.vortex-trading-theme section{animation:vortexRise .55s ease both}.vortex-trading-theme input:focus,.vortex-trading-theme textarea:focus{border-color:#00d395!important;box-shadow:0 0 0 3px rgba(0,211,149,.12);outline:none}.vortex-trading-theme button,.vortex-trading-theme a{transition:transform .2s ease,filter .2s ease,box-shadow .2s ease}.vortex-trading-theme button:hover,.vortex-trading-theme a:hover{filter:brightness(1.13);transform:translateY(-1px)}`}</style>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <style>{"\n@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap');\n@keyframes vFloat{0%,100%{transform:translateY(0) rotateX(0) rotateY(0)}50%{transform:translateY(-14px) rotateX(4deg) rotateY(-5deg)}}\n@keyframes vOrbit{to{transform:translate(-50%,-50%) rotate(360deg)}}\n@keyframes vRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}\n.vortex-trading-theme{font-family:'Space Grotesk',Inter,system-ui,sans-serif!important}\n.vortex-trading-theme h1,.vortex-trading-theme h2,.vortex-trading-theme h3{font-family:'Space Grotesk',sans-serif!important;letter-spacing:-.055em}\n.vortex-hero{position:relative;isolation:isolate;display:grid;grid-template-columns:1.05fr .95fr;align-items:center;min-height:340px;margin:12px 0 22px;padding:34px 38px;border:1px solid #24423e;border-radius:24px;overflow:hidden;background:radial-gradient(ellipse at 76% 48%,rgba(0,208,147,.15),transparent 37%),linear-gradient(120deg,#0e1c24,#0a141b 58%,#0c211e);box-shadow:0 24px 70px rgba(0,0,0,.28),inset 0 1px rgba(255,255,255,.035);animation:vRise .7s ease both}\n.vortex-hero:before{content:'';position:absolute;inset:0;z-index:-1;opacity:.18;background-image:linear-gradient(rgba(83,142,129,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(83,142,129,.22) 1px,transparent 1px);background-size:32px 32px;mask-image:linear-gradient(90deg,black,transparent)}\n.vortex-hero-copy{position:relative;z-index:2;max-width:560px}.vortex-eyebrow{display:flex;align-items:center;gap:9px;color:#70bca5;font:500 10px 'DM Mono',monospace;letter-spacing:2px}.vortex-live-dot{width:7px;height:7px;border-radius:50%;background:#00d395;box-shadow:0 0 12px #00d395;animation:vGlow 2s infinite}\n@keyframes vGlow{50%{box-shadow:0 0 22px 5px rgba(0,211,149,.4)}}\n.vortex-hero h2{font-size:clamp(36px,5vw,58px);line-height:.99;margin:22px 0 15px;color:#effbf7;font-weight:700}.vortex-hero h2 span{color:#00d395;text-shadow:0 0 28px rgba(0,211,149,.24)}.vortex-hero p{max-width:440px;color:#91aaa6;line-height:1.7;font-size:14px;margin:0}\n.vortex-hero-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:25px}.vortex-hero-tags span{border:1px solid #29453f;background:rgba(8,25,25,.55);border-radius:7px;padding:7px 9px;color:#8eaaa3;font:10px 'DM Mono',monospace;letter-spacing:.5px}\n.vortex-visual{height:280px;position:relative;perspective:900px;transform-style:preserve-3d}.vortex-core{position:absolute;left:50%;top:50%;width:150px;height:150px;transform:translate(-50%,-50%) rotateX(12deg) rotateY(-18deg);border-radius:38px;background:linear-gradient(145deg,#1c403b,#0a171d 65%);border:1px solid rgba(88,222,180,.55);box-shadow:0 0 0 10px rgba(0,211,149,.035),0 25px 60px rgba(0,0,0,.5),inset 4px 4px 14px rgba(255,255,255,.1),inset -8px -10px 20px rgba(0,0,0,.55);animation:vFloat 5s ease-in-out infinite;z-index:2}\n.vortex-core:before{content:'';position:absolute;inset:-16px;border:1px solid rgba(0,211,149,.18);border-radius:44px;transform:translateZ(-18px)}.vortex-core-inner{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-shadow:0 0 22px rgba(0,211,149,.4)}.vortex-core-inner span{font-size:68px;font-weight:700;line-height:1;color:#caffed;transform:translateZ(20px)}.vortex-core-inner small{font:10px 'DM Mono',monospace;letter-spacing:4px;color:#65bba0;margin-top:7px}\n.vortex-orbit{position:absolute;left:50%;top:50%;border:1px solid rgba(0,211,149,.24);border-radius:50%;transform-style:preserve-3d}.orbit-one{width:260px;height:110px;transform:translate(-50%,-50%) rotate(-28deg) rotateX(62deg);animation:vOrbit 18s linear infinite}.orbit-two{width:220px;height:220px;transform:translate(-50%,-50%) rotateX(68deg) rotateY(28deg);border-style:dashed;animation:vOrbit 28s linear infinite reverse}.orbit-one:after,.orbit-two:after{content:'';position:absolute;width:7px;height:7px;top:10%;left:15%;border-radius:50%;background:#00d395;box-shadow:0 0 14px #00d395}\n.vortex-candle{position:absolute;display:flex;align-items:center;justify-content:center;width:13px;height:75px;transform:rotateY(-28deg) rotateX(10deg);filter:drop-shadow(0 0 8px rgba(0,211,149,.2));animation:vFloat 4s ease-in-out infinite}.vortex-candle i{position:absolute;width:2px;height:100%;background:#56cfa7}.vortex-candle b{width:13px;height:48%;border-radius:2px;background:linear-gradient(90deg,#087e60,#5ce0ae,#087e60);box-shadow:inset 1px 0 rgba(255,255,255,.3),0 5px 12px rgba(0,0,0,.4)}.candle-a{left:12%;top:20%;animation-delay:-1s}.candle-b{left:24%;top:59%;height:56px;animation-delay:-2s}.candle-c{right:14%;top:15%;height:95px;animation-delay:-.5s}.candle-d{right:7%;top:63%;height:62px;animation-delay:-1.7s}\n.vortex-float-label{position:absolute;padding:9px 12px;border:1px solid #294a42;border-radius:9px;background:rgba(8,20,25,.85);box-shadow:0 10px 30px rgba(0,0,0,.25);backdrop-filter:blur(12px);font:9px 'DM Mono',monospace;letter-spacing:1px;color:#8db8aa}.vortex-float-label strong{color:#00d395;margin-left:8px}.label-top{top:7%;right:0}.label-bottom{bottom:7%;left:2%}.label-bottom span{display:inline-block;width:6px;height:6px;border-radius:50%;background:#00d395;margin-right:7px;box-shadow:0 0 8px #00d395}\n.vortex-command-strip{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 22px}.vortex-command-strip>div{display:flex;align-items:center;gap:12px;padding:14px 16px;border:1px solid #1d3339;border-radius:13px;background:linear-gradient(135deg,rgba(16,31,39,.9),rgba(10,20,26,.9));min-width:0}.vortex-command-strip small{display:block;color:#6e9189;font:9px 'DM Mono',monospace;letter-spacing:1.2px}.vortex-command-strip strong{display:block;color:#d7e9e3;font-size:12px;margin-top:4px;font-weight:600}.strip-icon{width:34px;height:34px;display:grid;place-items:center;flex:none;border:1px solid #245448;border-radius:10px;color:#00d395;background:rgba(0,211,149,.07);font-size:19px}\n.vortex-trading-theme section{animation:vRise .6s ease both}.vortex-trading-theme input:focus,.vortex-trading-theme textarea:focus{border-color:#00d395!important;box-shadow:0 0 0 3px rgba(0,211,149,.12);outline:none}.vortex-trading-theme button,.vortex-trading-theme a{transition:transform .2s ease,filter .2s ease,box-shadow .2s ease}.vortex-trading-theme button:hover,.vortex-trading-theme a:hover{filter:brightness(1.13);transform:translateY(-2px)}\n@media(max-width:700px){.vortex-hero{grid-template-columns:1fr;padding:26px 22px;min-height:unset}.vortex-hero-copy{max-width:none}.vortex-hero h2{font-size:42px}.vortex-visual{height:230px;margin-top:8px}.vortex-command-strip{grid-template-columns:1fr}.vortex-command-strip>div{padding:11px 13px}}\n@media(prefers-reduced-motion:reduce){.vortex-trading-theme *{animation:none!important;scroll-behavior:auto!important;transition:none!important}}\n"}</style>
        <style>{"\n.vortex-image-grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:12px;margin:0 0 22px}\n.vortex-image-card{position:relative;min-height:166px;border:1px solid #244039;border-radius:15px;overflow:hidden;background:#10201f;isolation:isolate}\n.vortex-image-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55;transition:transform .7s cubic-bezier(.2,.7,.2,1),opacity .4s}\n.vortex-image-card:hover img{transform:scale(1.07);opacity:.72}\n.vortex-image-card:after{content:'';position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(5,15,19,.92),rgba(5,15,19,.48) 62%,rgba(5,15,19,.1)),linear-gradient(0deg,rgba(5,15,19,.5),transparent 65%)}\n.vortex-image-copy{position:absolute;z-index:1;left:16px;right:14px;bottom:15px}\n.vortex-image-copy small{font:9px 'DM Mono',monospace;letter-spacing:1.4px;color:#79c7aa}\n.vortex-image-copy strong{display:block;margin-top:6px;color:#effbf7;font-size:16px;letter-spacing:-.4px}\n.vortex-image-copy span{display:block;margin-top:4px;color:#a2b8b0;font-size:11px;line-height:1.45}\n@media(max-width:700px){.vortex-image-grid{grid-template-columns:1fr}.vortex-image-card{min-height:145px}}\n"}</style>
        <a href="/" style={{ color: "#00b887", textDecoration: "none", fontSize: 14 }}>← Back to Vortex</a>
        <header style={{ margin: "30px 0 28px" }}>
          <div style={{ color: "#00d395", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>VORTEX WORKSPACE</div>
          <h1 style={{ fontSize: "clamp(34px, 6vw, 52px)", letterSpacing: -2, margin: "10px 0" }}>Trading Lab</h1>
          <p style={{ color: "#91a6a5", maxWidth: 650, lineHeight: 1.65 }}>Turn a trading lesson into a clear, testable rule set. Review the rules before testing them on historical data or a demo account.</p>
        </header>


        <section className="vortex-hero" aria-label="Vortex trading workspace introduction">
          <div className="vortex-hero-copy">
            <div className="vortex-eyebrow"><span className="vortex-live-dot" /> THE NEXT-GEN TRADING WORKSPACE</div>
            <h2>Read the market.<br/><span>Own your edge.</span></h2>
            <p>A focused command center for chart analysis, strategy research and disciplined historical testing.</p>
            <div className="vortex-hero-tags"><span>EURUSD · M5</span><span>SMART MONEY CONCEPTS</span><span>REPLAY & RESEARCH</span></div>
          </div>
          <div className="vortex-visual" aria-hidden="true">
            <div className="vortex-orbit orbit-one"></div><div className="vortex-orbit orbit-two"></div>
            <div className="vortex-core"><div className="vortex-core-inner"><span>V</span><small>VORTEX</small></div></div>
            <div className="vortex-candle candle-a"><i/><b/></div><div className="vortex-candle candle-b"><i/><b/></div><div className="vortex-candle candle-c"><i/><b/></div><div className="vortex-candle candle-d"><i/><b/></div>
            <div className="vortex-float-label label-top">MARKET FLOW <strong>↗</strong></div><div className="vortex-float-label label-bottom"><span/> LIQUIDITY SCAN</div>
          </div>
        </section>
        <div className="vortex-command-strip"><div><span className="strip-icon">⌁</span><div><small>WORKSPACE</small><strong>Trading intelligence</strong></div></div><div><span className="strip-icon">◈</span><div><small>CHART VIEW</small><strong>Live TradingView feed</strong></div></div><div><span className="strip-icon">⟲</span><div><small>RESEARCH</small><strong>Historical replay</strong></div></div></div>
        <section style={{margin:"12px 0 28px",padding:24,border:"1px solid #24443c",borderRadius:22,background:"radial-gradient(ellipse at 50% 0%,rgba(0,211,149,.12),transparent 55%),linear-gradient(145deg,#0d1c22,#091319)",boxShadow:"0 24px 60px rgba(0,0,0,.25)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:18,flexWrap:"wrap",marginBottom:20}}><div><div className="vortex-eyebrow"><span className="vortex-live-dot"/> BUILT FOR MARKET THINKERS</div><h2 style={{fontSize:"clamp(27px,4vw,39px)",lineHeight:1.05,margin:"13px 0 0",color:"#effbf7"}}>More than a chart.<br/><span style={{color:"#00d395"}}>Your edge, in focus.</span></h2></div><p style={{maxWidth:330,color:"#8da69e",fontSize:13,lineHeight:1.7,margin:0}}>Explore market structure, test ideas and turn raw price movement into a repeatable process.</p></div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:13}}>
            <article style={{position:"relative",minHeight:270,overflow:"hidden",border:"1px solid #31564a",borderRadius:16,background:"linear-gradient(145deg,#102a2b,#0b171e)",padding:18}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#9ab7ac",fontFamily:"monospace",letterSpacing:1}}><span>EURUSD / M5</span><b style={{color:"#4ce2ac"}}>+0.84%</b></div><svg viewBox="0 0 560 190" style={{width:"100%",height:180,marginTop:12}} role="img" aria-label="Illustrated rising candlestick price chart"><defs><linearGradient id="vortexChartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#00d395" stopOpacity=".35"/><stop offset="100%" stopColor="#00d395" stopOpacity="0"/></linearGradient></defs><path d="M0 160 L50 140 92 151 132 112 175 126 218 86 260 102 302 64 346 80 390 45 430 58 480 22 560 36 L560 190 L0 190Z" fill="url(#vortexChartFill)"/><path d="M0 160 L50 140 92 151 132 112 175 126 218 86 260 102 302 64 346 80 390 45 430 58 480 22 560 36" fill="none" stroke="#42e6ad" strokeWidth="3" strokeLinecap="round"/>{[38,82,126,170,214,258,302,346,390,434,478,522].map((x,i)=><g key={x}><path d={"M"+x+" "+(75+(i%4)*13)+" V"+(145+(i%3)*8)} stroke={i%3===0?"#ff7e80":"#40dba7"} strokeWidth="2"/><rect x={x-5} y={94+(i%4)*12} width="10" height="31" rx="2" fill={i%3===0?"#ff7e80":"#40dba7"}/></g>)}</svg><div style={{borderTop:"1px solid #29443c",paddingTop:9,display:"flex",justifyContent:"space-between",fontSize:9,color:"#77968b",fontFamily:"monospace"}}><span>PRICE ACTION</span><b style={{color:"#d9f5e9"}}>1.08426</b></div><div style={{position:"absolute",left:18,right:18,bottom:16,background:"linear-gradient(0deg,#0a171d 75%,transparent)",paddingTop:30}}><small style={{color:"#71c6a5",fontFamily:"monospace",letterSpacing:1}}>01 / MARKET STRUCTURE</small><strong style={{display:"block",fontSize:17,marginTop:5}}>Read the move, not the noise.</strong><span style={{fontSize:11,color:"#a0b7ae"}}>Understand momentum, liquidity and price behaviour.</span></div></article>
            <article style={{position:"relative",minHeight:270,overflow:"hidden",border:"1px solid #31564a",borderRadius:16,background:"radial-gradient(ellipse at 50% 38%,rgba(0,211,149,.18),transparent 65%),linear-gradient(145deg,#142526,#0b171e)",padding:18}}><div style={{position:"absolute",top:"15%",left:"9%",right:"9%",padding:16,border:"1px solid #426b5d",borderRadius:12,background:"rgba(8,19,23,.88)",boxShadow:"0 18px 40px #050b0e",transform:"perspective(700px) rotateY(-8deg) rotateX(4deg)"}}><div style={{display:"flex",gap:5}}><i style={{width:6,height:6,borderRadius:9,background:"#547c6c"}}/><i style={{width:6,height:6,borderRadius:9,background:"#547c6c"}}/><i style={{width:6,height:6,borderRadius:9,background:"#547c6c"}}/></div><small style={{display:"block",marginTop:17,color:"#7f9d92",fontFamily:"monospace",letterSpacing:1}}>STRATEGY PERFORMANCE</small><strong style={{display:"block",fontSize:32,marginTop:4}}>72.4% <span style={{fontSize:10,color:"#41dba7"}}>+8.2%</span></strong><div style={{height:65,display:"flex",alignItems:"end",gap:5,marginTop:10}}>{[36,54,43,70,58,82,66,94,74,100,85].map((h,i)=><i key={i} style={{height:h+"%",flex:1,borderRadius:"3px 3px 0 0",background:"linear-gradient(0deg,#087e60,#48dca9)"}}/>)}</div><div style={{display:"flex",justifyContent:"space-between",fontSize:8,color:"#648579",borderTop:"1px solid #254039",paddingTop:8,marginTop:10,fontFamily:"monospace"}}><span>WIN RATE</span><span>EXPECTANCY</span><span>RISK</span></div></div><div style={{position:"absolute",left:18,right:18,bottom:16,background:"linear-gradient(0deg,#0b171e 75%,transparent)",paddingTop:30}}><small style={{color:"#71c6a5",fontFamily:"monospace",letterSpacing:1}}>02 / STRATEGY INTELLIGENCE</small><strong style={{display:"block",fontSize:17,marginTop:5}}>Make every test count.</strong><span style={{fontSize:11,color:"#a0b7ae"}}>Measure setups with clear, honest statistics.</span></div></article>
            <article style={{position:"relative",minHeight:270,overflow:"hidden",border:"1px solid #31564a",borderRadius:16,background:"radial-gradient(ellipse at 50% 38%,rgba(0,211,149,.16),transparent 65%),linear-gradient(145deg,#142626,#0b171e)",padding:18}}><div style={{position:"absolute",inset:"12% 8% 27%",backgroundImage:"linear-gradient(rgba(92,151,130,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(92,151,130,.16) 1px,transparent 1px)",backgroundSize:"25px 25px",transform:"perspective(500px) rotateX(28deg)"}}><div style={{position:"absolute",top:"28%",left:0,right:0,borderTop:"1px dashed #4cae86"}}/><div style={{position:"absolute",top:"55%",left:0,right:0,borderTop:"1px dashed #4cae86"}}/><b style={{position:"absolute",right:8,top:"18%",padding:"5px 8px",border:"1px solid #337e65",borderRadius:5,background:"#102b26",color:"#7de6bb",font:"9px monospace"}}>BSL</b><b style={{position:"absolute",left:8,bottom:"12%",padding:"5px 8px",border:"1px solid #337e65",borderRadius:5,background:"#102b26",color:"#7de6bb",font:"9px monospace"}}>SSL</b><div style={{position:"absolute",width:"75%",height:3,left:"12%",top:"49%",background:"linear-gradient(90deg,transparent,#48e0ac,transparent)",transform:"rotate(-32deg)",boxShadow:"0 0 15px #00d395"}}/><div style={{position:"absolute",width:16,height:16,left:"57%",top:"37%",border:"2px solid #54e7b3",borderRadius:"50%",boxShadow:"0 0 0 8px rgba(0,211,149,.12),0 0 24px #00d395"}}/></div><div style={{position:"absolute",left:18,right:18,bottom:16,background:"linear-gradient(0deg,#0b171e 75%,transparent)",paddingTop:30}}><small style={{color:"#71c6a5",fontFamily:"monospace",letterSpacing:1}}>03 / LIQUIDITY & EXECUTION</small><strong style={{display:"block",fontSize:17,marginTop:5}}>Wait for confirmation.</strong><span style={{fontSize:11,color:"#a0b7ae"}}>Build a process around patience and risk control.</span></div></article>
          </div>
        </section>

        <section aria-label="Live market chart" style={{ ...panel, marginBottom: 20, padding: 14, background: "linear-gradient(145deg, #0c171e 0%, #101d25 55%, #0b2822 100%)", borderColor: "#263b39", color: "#e6f0ec", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "4px 4px 13px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 9, height: 9, borderRadius: 99, background: "#00d395", boxShadow: "0 0 14px #00d395", display: "inline-block" }} />
              <div><div style={{ fontSize: 11, letterSpacing: 1.6, color: "#8ba9a1", fontWeight: 700 }}>MARKET TERMINAL</div><h2 style={{ margin: "3px 0 0", fontSize: 21, letterSpacing: -.5 }}>EUR / USD <span style={{ color: "#91a8a1", fontSize: 13, fontWeight: 500 }}>· Euro / US Dollar</span></h2></div>
            </div>
            <div style={{ display: "flex", gap: 7, alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, border: "1px solid #344b47", borderRadius: 8, padding: "7px 10px", color: "#b8ccc5" }}>5 MIN</span>
              <span style={{ fontSize: 11, border: "1px solid #344b47", borderRadius: 8, padding: "7px 10px", color: "#b8ccc5" }}>TRADINGVIEW</span>
            </div>
          </div>
          <div style={{ border: "1px solid #263b39", borderRadius: 12, overflow: "hidden", background: "#0d151a", minHeight: 440 }}>
            <iframe title="TradingView EURUSD five minute interactive chart" src="https://s.tradingview.com/widgetembed/?frameElementId=vortex-eurusd-chart&symbol=FX%3AEURUSD&interval=5&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=0d151a&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&locale=en" style={{ display: "block", width: "100%", height: 470, border: 0 }} loading="lazy" allowFullScreen />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", padding: "11px 4px 2px", color: "#829a93", fontSize: 11 }}>
            <span>Interactive chart · switch symbols and timeframes inside the chart</span><span>Market data supplied by TradingView; availability and delays depend on the feed.</span>
          </div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 14, marginBottom: 20 }}>
          {[["01", "Analyze a strategy", "Submit a video reference and its transcript. Vortex organizes the rules."], ["02", "Validate the rules", "Review entries, exits, indicators and risk conditions before testing."], ["03", "Test safely", "Historical backtesting and paper trading are planned next. No live orders are placed."]].map(([n, title, desc]) => (
            <section key={n} style={{ ...panel, padding: 18 }}>
              <div style={{ color: "#00d395", fontSize: 12, fontWeight: 700 }}>{n}</div>
              <h3 style={{ margin: "9px 0 6px", fontSize: 16 }}>{title}</h3>
              <p style={{ color: "#91a6a5", fontSize: 13, lineHeight: 1.55, margin: 0 }}>{desc}</p>
            </section>
          ))}
        </div>

        <form onSubmit={analyze} style={{ ...panel, display: "grid", gap: 14 }}>
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 20 }}>Strategy source</h2>
            <p style={{ color: "#91a6a5", fontSize: 13, margin: 0 }}>Add the YouTube URL as a reference, then paste its transcript or the strategy rules below.</p>
          </div>
          <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 600 }}>YouTube video URL (optional)
            <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." style={field} />
          </label>
          <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 600 }}>Transcript or strategy explanation
            <textarea value={transcript} onChange={e => setTranscript(e.target.value)} rows={8} placeholder="Paste the transcript, subtitles, or explain the strategy rules here…" style={{ ...field, resize: "vertical", lineHeight: 1.55 }} />
          </label>
          {error && <p role="alert" style={{ color: "#a84f45", fontSize: 13, margin: 0 }}>{error}</p>}
          <button disabled={loading} type="submit" style={{ border: 0, borderRadius: 12, padding: "13px 18px", background: "#00b887", color: "white", fontWeight: 700, fontSize: 14, cursor: loading ? "wait" : "pointer", opacity: loading ? .65 : 1 }}>
            {loading ? "Analyzing strategy…" : "Analyze strategy"}
          </button>
          <p style={{ color: "#91a6a5", fontSize: 11, margin: 0 }}>Vortex does not automatically download or extract YouTube videos. Only submit transcripts or content you are allowed to use.</p>
        </form>


        <section style={{ ...panel, marginTop: 20, display:"flex", alignItems:"center", justifyContent:"space-between", gap:14, flexWrap:"wrap" }}>
          <div><div style={{color:"#00b887",fontSize:12,fontWeight:700,letterSpacing:1}}>WATCH THE TEST RUN</div><h2 style={{margin:"7px 0 4px",fontSize:20}}>Live Backtesting Chat</h2><p style={{color:"#91a6a5",fontSize:13,margin:0,lineHeight:1.5}}>Replay historical candles and watch Vortex narrate demo entries, stop-losses and take-profits.</p></div>
          <a href="/trading-lab/live" style={{display:"inline-block",padding:"12px 16px",borderRadius:11,background:"#00b887",color:"white",fontWeight:700,textDecoration:"none",fontSize:13}}>Open live replay →</a>
        </section>

        <section style={{ ...panel, marginTop: 20, display:"grid", gap:14 }}>
          <div>
            <div style={{color:"#00b887",fontSize:12,fontWeight:700,letterSpacing:1}}>HISTORICAL SIMULATION · EURUSD M5</div>
            <h2 style={{margin:"8px 0 5px",fontSize:22}}>Liquidity Backtester</h2>
            <p style={{color:"#91a6a5",fontSize:13,lineHeight:1.6,margin:0}}>Import historical 5-minute EURUSD candles as CSV. Vortex will scan for structure, liquidity sweeps and confirmation, then simulate entries, stops and targets.</p>
          </div>
          <label style={{display:"grid",gap:7,fontSize:13,fontWeight:600}}>Historical CSV file
            <input type="file" accept=".csv,text/csv" onChange={e=>loadCsvFile(e.target.files?.[0])} style={{...field,padding:10}} />
          </label>
          <label style={{display:"grid",gap:7,fontSize:13,fontWeight:600}}>Or paste CSV data
            <textarea value={csv} onChange={e=>setCsv(e.target.value)} rows={6} placeholder={"time,open,high,low,close,spread\n2026-01-05T00:00:00Z,1.1700,1.1705,1.1698,1.1703,0.00012"} style={{...field,fontFamily:"monospace",fontSize:12,resize:"vertical"}} />
          </label>
          <button type="button" disabled={backtesting || !csv.trim()} onClick={runBacktest} style={{border:0,borderRadius:12,padding:"13px 18px",background:"#00b887",color:"white",fontWeight:700,fontSize:14,cursor:"pointer",opacity: (backtesting || !csv.trim()) ? 0.6 : 1}}>
            {backtesting ? "Running historical simulation…" : "Run EURUSD M5 backtest"}
          </button>
          {backtestError && <p role="alert" style={{color:"#b4534b",fontSize:13,margin:0}}>{backtestError}</p>}
          <p style={{color:"#91a6a5",fontSize:11,margin:0}}>Required headers: time, open, high, low, close. Optional: spread (price units, e.g. 0.00012 = 1.2 pips). Use chronological, 5-minute data. This is simulation only; no broker or live orders are connected.</p>
        </section>
        {backtest && <section style={{...panel,marginTop:16}}>
          <div style={{color:"#00b887",fontSize:12,fontWeight:700,letterSpacing:1}}>BACKTEST REPORT · COMPLETED</div>
          <h2 style={{fontSize:22,margin:"8px 0"}}>{backtest.symbol} · {backtest.timeframe}</h2>
          <p style={{fontSize:12,color:"#91a6a5",lineHeight:1.5}}>Candles: {backtest.candles.toLocaleString()} · {backtest.firstCandle} to {backtest.lastCandle}</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(125px,1fr))",gap:10,marginTop:14}}>
            {[[ "Trades",backtest.tradeCount ],["Win rate",backtest.winRate+"%"],["Expectancy",backtest.expectancyR+"R"],["Profit factor",backtest.profitFactor ?? "—"],["Net result",backtest.netR+"R"],["Max drawdown",backtest.maxDrawdownR+"R"]].map(([label,value])=><div key={String(label)} style={{border:"1px solid #263942",borderRadius:12,padding:12}}><div style={{fontSize:11,color:"#91a6a5"}}>{label}</div><strong style={{fontSize:21,display:"block",marginTop:5}}>{value}</strong></div>)}
          </div>
          <p style={{fontSize:13,color:"#91a6a5",marginTop:14}}>Detected {backtest.signalCount} sweep candidates · {backtest.wins} winning trades · {backtest.losses} losing trades.</p>
          <h3 style={{fontSize:15,margin:"20px 0 8px"}}>Assumptions used</h3>
          <ul style={{paddingLeft:20,fontSize:12,lineHeight:1.7,color:"#91a6a5"}}>{backtest.assumptions.map((x,i)=><li key={i}>{x}</li>)}</ul>
          <h3 style={{fontSize:15,margin:"20px 0 8px"}}>Recent trades</h3>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:620}}>
              <thead><tr>{["Side","Entry time","Entry","Stop","Target","Exit","Result"].map(x=><th key={x} style={{textAlign:"left",padding:8,borderBottom:"1px solid #263942"}}>{x}</th>)}</tr></thead>
              <tbody>{backtest.trades.slice(-30).reverse().map((t,i)=><tr key={i}>{[t.direction,t.entryTime,t.entry,t.stop,t.target,t.exit,t.r+"R · "+t.outcome].map((v,j)=><td key={j} style={{padding:8,borderBottom:"1px solid #263942",whiteSpace:"nowrap"}}>{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p style={{borderTop:"1px solid #263942",paddingTop:12,marginTop:16,fontSize:11,color:"#9a7841"}}>Prototype engine. Results depend on data quality and provisional rule assumptions. No out-of-sample validation has been performed. Do not use this report as evidence of future profitability.</p>
        </section>}
\n        {analysis && <section style={{ ...panel, marginTop: 18 }}>
          <div style={{ color: "#00b887", fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>ANALYSIS COMPLETE · REVIEW REQUIRED</div>
          <h2 style={{ fontSize: 22, margin: "10px 0" }}>Strategy breakdown</h2>
          <p style={{ lineHeight: 1.65, color: "#91a6a5" }}>{analysis.summary}</p>
          {([["Rules", analysis.rules], ["Indicators", analysis.indicators], ["Entry conditions", analysis.entries], ["Exit conditions", analysis.exits], ["Risks and missing details", analysis.risks]] as [string, string[]][]).map(([heading, items]) => (
            <div key={heading} style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: 15, marginBottom: 8 }}>{heading}</h3>
              {items?.length ? <ul style={{ paddingLeft: 20, margin: 0, lineHeight: 1.7, color: "#b5c5c4" }}>{items.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p style={{ color: "#91a6a5", fontSize: 13 }}>Not specified in the supplied material.</p>}
            </div>
          ))}
          <p style={{ borderTop: "1px solid #263942", paddingTop: 14, marginTop: 20, color: "#8a7040", fontSize: 12 }}>This is an interpretation of the supplied text, not verified trading performance or financial advice. Confirm every rule before backtesting.</p>
        </section>}
      </div>
    </main>
  );
}
