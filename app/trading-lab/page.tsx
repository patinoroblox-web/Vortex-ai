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
        <a href="/" style={{ color: "#00b887", textDecoration: "none", fontSize: 14 }}>← Back to Vortex</a>
        <header style={{ margin: "30px 0 28px" }}>
          <div style={{ color: "#00d395", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>VORTEX WORKSPACE</div>
          <h1 style={{ fontSize: "clamp(34px, 6vw, 52px)", letterSpacing: -2, margin: "10px 0" }}>Trading Lab</h1>
          <p style={{ color: "#91a6a5", maxWidth: 650, lineHeight: 1.65 }}>Turn a trading lesson into a clear, testable rule set. Review the rules before testing them on historical data or a demo account.</p>
        </header>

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
