import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

type Candle = { time: string; open: number; high: number; low: number; close: number; spread: number };
type Pivot = { index: number; price: number; kind: "high" | "low" };

function parseCsv(input: string): Candle[] {
  const lines = input.trim().split(/\\r?\\n/).filter(Boolean);
  if (lines.length < 30) throw new Error("Please provide at least 30 historical candles in CSV format.");
  const headers = lines[0].split(",").map(x => x.trim().toLowerCase());
  const col = (names: string[]) => headers.findIndex(h => names.includes(h));
  const ti = col(["time", "timestamp", "datetime", "date"]);
  const oi = col(["open"]), hi = col(["high"]), li = col(["low"]), ci = col(["close"]), si = col(["spread"]);
  const ao = col(["ask_open"]), ah = col(["ask_high"]), al = col(["ask_low"]), ac = col(["ask_close"]);
  const hasAsk = [ao, ah, al, ac].every(x => x >= 0);
  if ([ti, oi, hi, li, ci].some(x => x < 0)) throw new Error("CSV needs headers: time,open,high,low,close. Optional: spread or ask_open,ask_high,ask_low,ask_close.");
  const rows = lines.slice(1).map((line, n) => {
    const p = line.split(",").map(x => x.trim());
    const nums = [oi, hi, li, ci].map(i => Number(p[i]));
    const time = p[ti];
    if (!time || nums.some(x => !Number.isFinite(x))) throw new Error(`Invalid candle on CSV line ${n + 2}.`);
    const [open, high, low, close] = nums;
    if (high < Math.max(open, close, low) || low > Math.min(open, close, high)) throw new Error(`Invalid OHLC values on CSV line ${n + 2}.`);
    let spread = 0.00012;
    if (hasAsk) {
      const ask = [ao, ah, al, ac].map(i => Number(p[i]));
      if (ask.some(x => !Number.isFinite(x)) || ask.some((x, i) => x < nums[i])) throw new Error(`Invalid ask quote on CSV line ${n + 2}.`);
      spread = ask.reduce((sum, x, i) => sum + (x - nums[i]), 0) / 4;
    } else if (si >= 0) {
      const parsed = Number(p[si]);
      spread = Number.isFinite(parsed) ? Math.max(0, parsed) : 0.00012;
    }
    return { time, open, high, low, close, spread };
  });
  for (let i = 1; i < rows.length; i++) {
    if (Date.parse(rows[i].time) <= Date.parse(rows[i - 1].time)) throw new Error("Candles must be in strictly increasing timestamp order.");
  }
  return rows;
}

function runBacktest(c: Candle[]) {
  const left = 3, right = 3, atrPeriod = 14, pip = 0.0001;
  const tr = c.map((x, i) => i ? Math.max(x.high - x.low, Math.abs(x.high - c[i - 1].close), Math.abs(x.low - c[i - 1].close)) : x.high - x.low);
  const atr = c.map((_, i) => {
    const start = Math.max(0, i - atrPeriod + 1);
    return tr.slice(start, i + 1).reduce((a, b) => a + b, 0) / (i - start + 1);
  });
  const pivots: Pivot[] = [];
  const trades: any[] = [];
  const signals: any[] = [];
  let lastPivotHigh: Pivot | undefined, lastPivotLow: Pivot | undefined;
  let positionUntil = -1;
  const usedPools = new Set<string>();
  for (let i = left + right; i < c.length - 2; i++) {
    const candidateIndex = i - right;
    const candidate = c[candidateIndex];
    const isHigh = c.slice(candidateIndex - left, candidateIndex + right + 1).every((x, j) => j + candidateIndex - left === candidateIndex || candidate.high >= x.high);
    const isLow = c.slice(candidateIndex - left, candidateIndex + right + 1).every((x, j) => j + candidateIndex - left === candidateIndex || candidate.low <= x.low);
    if (isHigh) { lastPivotHigh = { index: candidateIndex, price: candidate.high, kind: "high" }; pivots.push(lastPivotHigh); }
    if (isLow) { lastPivotLow = { index: candidateIndex, price: candidate.low, kind: "low" }; pivots.push(lastPivotLow); }

    const priorHighs = pivots.filter(p => p.kind === "high" && p.index < i && i - p.index <= 150);
    const priorLows = pivots.filter(p => p.kind === "low" && p.index < i && i - p.index <= 150);
    const tolerance = Math.max(2 * pip, 0.1 * atr[i]);
    const equalHigh = priorHighs.length >= 2 && priorHighs.slice(-2).every(p => Math.abs(p.price - priorHighs[priorHighs.length - 1].price) <= tolerance);
    const equalLow = priorLows.length >= 2 && priorLows.slice(-2).every(p => Math.abs(p.price - priorLows[priorLows.length - 1].price) <= tolerance);
    const buyPool = equalHigh ? priorHighs[priorHighs.length - 1].price : lastPivotHigh?.price;
    const sellPool = equalLow ? priorLows[priorLows.length - 1].price : lastPivotLow?.price;
    const recentHighs = priorHighs.slice(-2), recentLows = priorLows.slice(-2);
    const bullish = recentHighs.length === 2 && recentLows.length === 2 && recentHighs[1].price > recentHighs[0].price && recentLows[1].price > recentLows[0].price;
    const bearish = recentHighs.length === 2 && recentLows.length === 2 && recentHighs[1].price < recentHighs[0].price && recentLows[1].price < recentLows[0].price;

    let direction: "BUY" | "SELL" | null = null;
    let pool = 0;
    if (bullish && sellPool && c[i].low < sellPool && c[i].close > sellPool) { direction = "BUY"; pool = sellPool; }
    if (bearish && buyPool && c[i].high > buyPool && c[i].close < buyPool) { direction = "SELL"; pool = buyPool; }
    if (!direction) continue;
    const poolKey = `${direction}-${pool.toFixed(5)}-${i}`;
    if (usedPools.has(poolKey)) continue;
    usedPools.add(poolKey);
    const sweepExtreme = direction === "BUY" ? c[i].low : c[i].high;
    let confirmation = -1;
    for (let j = i + 1; j <= Math.min(i + 3, c.length - 2); j++) {
      const range = Math.max(c[j].high - c[j].low, 1e-8);
      const body = Math.abs(c[j].close - c[j].open);
      const bodyRatio = body / range;
      if (direction === "BUY" && c[j].close > c[j - 1].high && c[j].close > c[j].open && bodyRatio >= 0.5) { confirmation = j; break; }
      if (direction === "SELL" && c[j].close < c[j - 1].low && c[j].close < c[j].open && bodyRatio >= 0.5) { confirmation = j; break; }
    }
    signals.push({ time: c[i].time, direction, pool, sweepExtreme, confirmation: confirmation >= 0 ? c[confirmation].time : null });
    if (confirmation < 0 || confirmation + 1 >= c.length || confirmation + 1 <= positionUntil) continue;
    const entryIndex = confirmation + 1;
    const entryCandle = c[entryIndex];
    const entry = direction === "BUY" ? entryCandle.open + entryCandle.spread / 2 : entryCandle.open - entryCandle.spread / 2;
    const buffer = pip + entryCandle.spread;
    const stop = direction === "BUY" ? sweepExtreme - buffer : sweepExtreme + buffer;
    const risk = Math.abs(entry - stop);
    if (risk < pip) continue;
    const opposing = direction === "BUY" ? priorHighs.filter(p => p.price > entry).map(p => p.price).sort((a,b)=>a-b)[0] : priorLows.filter(p => p.price < entry).map(p => p.price).sort((a,b)=>b-a)[0];
    const target = opposing && Math.abs(opposing - entry) / risk >= 1.5 ? opposing : entry + (direction === "BUY" ? 2 : -2) * risk;
    let exitIndex = -1, exitPrice = 0, outcome = "TIME";
    for (let j = entryIndex; j < c.length; j++) {
      const hitStop = direction === "BUY" ? c[j].low <= stop : c[j].high >= stop;
      const hitTarget = direction === "BUY" ? c[j].high >= target : c[j].low <= target;
      if (hitStop || hitTarget) {
        exitIndex = j;
        if (hitStop) { exitPrice = stop; outcome = "LOSS"; }
        else { exitPrice = target; outcome = "WIN"; }
        break;
      }
    }
    if (exitIndex < 0) { exitIndex = c.length - 1; exitPrice = c[exitIndex].close; }
    const costs = entryCandle.spread / 2 + c[exitIndex].spread / 2;
    const signed = (exitPrice - entry) * (direction === "BUY" ? 1 : -1);
    const netR = (signed - costs) / risk;
    trades.push({ direction, signalTime: c[i].time, entryTime: entryCandle.time, exitTime: c[exitIndex].time, entry: +entry.toFixed(5), stop: +stop.toFixed(5), target: +target.toFixed(5), exit: +exitPrice.toFixed(5), outcome: netR > 0 ? "WIN" : "LOSS", r: +netR.toFixed(2), durationBars: exitIndex - entryIndex });
    positionUntil = exitIndex;
    i = Math.max(i, confirmation);
  }
  const wins = trades.filter(t => t.r > 0);
  const losses = trades.filter(t => t.r <= 0);
  const sumR = trades.reduce((s,t)=>s+t.r,0);
  const grossWins = wins.reduce((s,t)=>s+t.r,0);
  const grossLosses = Math.abs(losses.reduce((s,t)=>s+t.r,0));
  let equity = 0, peak = 0, maxDrawdown = 0;
  for (const t of trades) { equity += t.r; peak = Math.max(peak,equity); maxDrawdown = Math.max(maxDrawdown,peak-equity); }
  return {
    symbol:"EURUSD", timeframe:"5m", candles:c.length, firstCandle:c[0].time, lastCandle:c[c.length-1].time,
    signalCount:signals.length, tradeCount:trades.length, wins:wins.length, losses:losses.length,
    winRate:trades.length ? +(wins.length/trades.length*100).toFixed(1) : 0,
    expectancyR:trades.length ? +(sumR/trades.length).toFixed(2) : 0,
    profitFactor:grossLosses ? +(grossWins/grossLosses).toFixed(2) : null,
    netR:+sumR.toFixed(2), maxDrawdownR:+maxDrawdown.toFixed(2),
    assumptions:["3-bar confirmed pivots (3 left/3 right)","Equal highs/lows within max(2 pips, 0.1 x ATR14)","Sweep requires wick beyond pool and close back through it","Confirmation within 3 bars; directional candle body >= 50% of range and close beyond prior candle extreme","Entry at next bar open; stop beyond sweep extreme plus 1 pip and spread buffer","Nearest opposing pivot target if >=1.5R; otherwise 2R","Same-bar stop/target collision counts as stop first","CSV spread used when present; otherwise assumed 1.2 pips"],
    signals:signals.slice(-100), trades:trades.slice(-200)
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.csv !== "string" || body.csv.length > 5_000_000) return NextResponse.json({ error:"Upload/paste a CSV under 5 MB." }, {status:400});
    const candles = parseCsv(body.csv);
    return NextResponse.json({ result:runBacktest(candles) });
  } catch (error) {
    return NextResponse.json({ error:error instanceof Error ? error.message : "Backtest failed." }, {status:400});
  }
}
