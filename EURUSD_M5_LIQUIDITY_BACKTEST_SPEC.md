# Vortex EURUSD M5 Liquidity Backtesting Specification

Status: Design specification / provisional assumptions. This document is not evidence that the strategy has been backtested.

## Objective
Build a deterministic, reproducible historical backtester for EURUSD on 5-minute candles based on the supplied TJR "Master Liquidity Concepts" transcript. The engine must distinguish transcript rules from engineering assumptions, avoid look-ahead bias, model trading costs, and expose every signal and trade for review.

## Scope and safety
- Instrument: EURUSD.
- Signal/execution timeframe: 5-minute OHLC candles.
- Initial mode: historical simulation only. No broker connection and no live orders.
- Paper trading is a later phase, after historical validation and a separate user approval.
- The target is at least 100 distinct eligible trade opportunities, not 100 replays of the same sample.
- Do not promise a win rate or profitability.

## Strategy hierarchy from the transcript
1. Market structure is the foundation.
2. Supply/demand and order blocks are primary contextual confluences.
3. Liquidity is an additional confluence, not a standalone signal.
4. Wait for a sweep and then evidence that pressure has weakened / price has confirmed in the intended direction.
5. Use invalidation beyond the sweep extreme; target opposing liquidity / structure or a predeclared reward multiple.

## Rules directly supported by the transcript
- Bullish structure is described as higher highs and higher lows; bearish structure as lower highs and lower lows.
- Liquidity areas include equal highs/lows, swing highs/lows, trendlines, and support/resistance.
- A downside sweep followed by bullish signs may offer a buy; an upside sweep followed by bearish signs may offer a sell.
- The lesson's examples place stops beyond the sweep extreme and target opposing highs/lows or zones.
- The presenter says market structure and supply/demand are more important than liquidity alone.
- The lesson does not define exact pivot lengths, equal-level tolerance, zone construction, confirmation candle formula, session filter, or a universal RR target.

## Provisional machine-readable assumptions (must be configurable)
These are implementation choices for a first test, not claims that the presenter specified them.

### Candle and data handling
- Require timestamp, open, high, low, close, and preferably bid/ask spread for every candle.
- Store timestamps in UTC; display local times separately if needed.
- Reject duplicate, out-of-order, malformed, and missing candles. Do not silently fill gaps.
- Use only fully closed candles to create signals.
- A signal confirmed at candle close can enter no earlier than the next candle open.
- Include spread, commission (if applicable), and configurable slippage. If bid/ask data is unavailable, use a documented fixed or time-varying spread assumption and label results as approximate.

### Market structure
- Detect confirmed swing pivots using configurable left/right bars; initial default: 3 bars on each side.
- A pivot becomes available only after all right-side bars have closed. This prevents look-ahead.
- Classify structure from the most recent confirmed swing sequence. Bullish requires a higher high and higher low; bearish requires a lower high and lower low.
- Define BOS as a candle close beyond the latest confirmed opposing swing level, not merely a wick.
- If structure is mixed or not established, classify as neutral and do not open a trade in the baseline test.

### Equal highs/lows and liquidity pools
- Initial equal-level tolerance: max(2 pips, 0.10 x ATR(14)); make configurable and test sensitivity.
- Require at least two confirmed swing highs/lows within tolerance.
- Buy-side liquidity is marked above equal/swing highs; sell-side liquidity below equal/swing lows.
- Trendline and subjective support/resistance pools are deferred from automated entries in v1 unless converted into explicit, reproducible rules.

### Sweep definition
- Bullish candidate: candle low trades below a known sell-side pool and the candle closes back above the pool.
- Bearish candidate: candle high trades above a known buy-side pool and the candle closes back below the pool.
- Record sweep depth, pool type, pool price, and candle timestamp.
- A wick through a level without a close back through it is a breakout/unclear event, not automatically a reversal sweep.

### Supply/demand context
- The transcript prioritizes supply/demand but does not provide a formula.
- Provisional v1 zone proxy: the last opposing-colour candle before a confirmed displacement candle that closes through a confirmed swing level (BOS). Zone boundaries are that candle's high/low.
- Zones are valid only after the displacement/BOS is confirmed; no retroactive use before confirmation.
- This proxy is an engineering approximation, not a verified reproduction of the presenter's zone drawing.
- Require the sweep to occur at/inside a relevant demand zone for buys or supply zone for sells in the strict baseline. Also report a relaxed variant without this filter to show its effect.

### Confirmation and entry
- The transcript describes weakening pressure and bullish/bearish candles, but does not define an exact formula.
- Provisional baseline: within the next 3 closed candles after the sweep, require a directional confirmation candle that closes beyond the prior candle's high (buy) or low (sell), with body size at least 50% of that candle's full range.
- Enter at the next candle open after confirmation. If confirmation does not occur within 3 bars, expire the setup.
- No entry if a new opposite-side sweep or structure invalidation occurs before entry.
- Compare a separate confirmation variant (close beyond the sweep candle midpoint plus directional body) as a sensitivity test; do not silently combine variants.

### Stop, target, and trade management
- Buy stop: below sweep low; sell stop: above sweep high.
- Add configurable buffer: initial 1 pip plus estimated spread/slippage allowance.
- Primary target: nearest pre-identified opposing liquidity pool or opposing valid zone, provided it offers at least 1.5R; otherwise skip in strict baseline.
- Report a separate fixed 2R target variant. Do not choose the better target retrospectively.
- One open position at a time; no pyramiding in v1.
- If stop and target are both touched in the same 5-minute candle and tick/order data cannot resolve order, assume stop first (conservative).
- Close any open trade at the end of the test period and label it time-expired.

## Backtest execution and anti-bias controls
- Signals may reference only data known at the signal candle close.
- Pivots, zones, and liquidity pools become usable only after confirmation.
- Fill at next bar open plus adverse execution costs; never fill at the signal candle's earlier price.
- Apply costs to every trade and show gross and net results.
- Prevent overlapping trades in v1.
- Keep chronological train/validation/test partitions. Tune only on training data; report untouched test results separately.
- Use walk-forward checks and sensitivity tests for pivot length, equal-level tolerance, spread, and confirmation rule.
- Record the exact data vendor, date range, timezone, missing-bar count, and cost assumptions for every run.

## Required outputs
- Total signals, eligible trades, executed trades, skipped setups and skip reasons.
- Wins, losses, breakevens, win rate, average R, expectancy in R, profit factor, gross/net P&L.
- Maximum drawdown (equity and percent), longest losing streak, average win/loss, holding time.
- Results by long/short, session, month, and market regime.
- Trade ledger with entry/exit timestamps, prices, direction, sweep type/level, structure state, zone reference, stop, target, costs, outcome, and R multiple.
- Chart/event annotations for every candidate and executed trade.
- Confidence note and sample size; never label a small sample as statistically conclusive.

## Acceptance criteria for v1
1. Deterministic: same data and settings produce identical trades and metrics.
2. No look-ahead: unit tests verify pivot/zone/sweep availability timestamps.
3. Cost-aware: spread/slippage/commission assumptions are visible and applied.
4. Auditable: every trade can be reconstructed from its candle data and rule log.
5. Conservative ambiguity handling: same-candle stop/target collision resolves to stop first.
6. A 100-trade milestone means 100 distinct trades from chronological market data; if the chosen data period does not contain 100 valid setups, report the actual number rather than manufacture samples.

## Build sequence
1. Obtain a licensed EURUSD M5 historical candle dataset with spread or a defensible spread model.
2. Implement and unit-test candle validation, pivots, structure, liquidity pools, sweeps, zones, and confirmation.
3. Implement next-bar execution, stops/targets, cost model, and trade ledger.
4. Run baseline and predeclared sensitivity variants.
5. Review at least 100 distinct trades if available, then perform out-of-sample and walk-forward evaluation.
6. Only after review, design a demo/paper-trading adapter. No live execution in this project phase.

## Open research questions (do not guess silently)
- Which historical EURUSD data source and date range will be used?
- Does the provider supply realistic historical spread/bid-ask data?
- Should the first report include all sessions or a predeclared session filter?
- Is the demand/supply proxy acceptable, or should the user provide a separate lesson that defines these zones?
