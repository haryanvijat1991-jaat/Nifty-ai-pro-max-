import { RefreshCw, Volume2, Unplug, CheckCircle2, AlertTriangle } from 'lucide-react';
import type {
  OptionStrikeRow,
  TechnicalSnapshot,
  TradingMode,
  TradingSignal,
} from '../types';
import { HINDI_ALERT_SCRIPTS, formatLakhs } from '../utils/optionsEngine';

interface OptionsAnalyzerViewProps {
  mode: TradingMode;
  spot: number;
  chain: OptionStrikeRow[];
  technicals: TechnicalSnapshot;
  signal: TradingSignal;
  countdown: number;
  demoBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  onChangeDemoBias: (bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL') => void;
  onManualRefresh: () => void;
  onTriggerVoice: (kind: keyof typeof HINDI_ALERT_SCRIPTS, label: string) => void;
}

export function OptionsAnalyzerView({
  mode,
  spot,
  chain,
  technicals,
  signal,
  countdown,
  demoBias,
  onChangeDemoBias,
  onManualRefresh,
  onTriggerVoice,
}: OptionsAnalyzerViewProps) {
  if (mode === 'LIVE') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-dashed border-red-500/40 bg-[#0B162C] p-10 text-center">
          <Unplug className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-white">
            Live Options Chain Unavailable
          </h2>
          <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto">
            Shoonya API WebSocket is disconnected. In accordance with safety policy, Live Mode never falls back to simulated strikes and outputs NO TRADE until authorized live data resumes.
          </p>
          <p className="mt-4 text-xs font-mono text-amber-400">
            Active Live Signal: NO TRADE · 11-Strike Auto-Refresh Paused
          </p>
        </div>
      </div>
    );
  }

  const totalCeOI = chain.reduce((a, r) => a + r.ceOI, 0);
  const totalPeOI = chain.reduce((a, r) => a + r.peOI, 0);
  const totalCeChg = chain.reduce((a, r) => a + r.ceOIChange, 0);
  const totalPeChg = chain.reduce((a, r) => a + r.peOIChange, 0);
  const overallPCR = totalPeOI / Math.max(1, totalCeOI);
  const peShare = (totalPeOI / Math.max(1, totalCeOI + totalPeOI)) * 100;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-[#1B2D4E] bg-[#0B162C] px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Nifty Options AI Analyzer · 11 Strikes (ATM ±5)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            DEMO simulation · Spot {spot.toFixed(1)} · Auto-updates every 30s (next in{' '}
            <span className="font-mono text-amber-400 tabular-nums">{countdown}s</span>)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#060D1A] border border-[#1B2D4E]">
            {(['BULLISH', 'NEUTRAL', 'BEARISH'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => onChangeDemoBias(b)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                  demoBias === b
                    ? b === 'BULLISH'
                      ? 'bg-emerald-600 text-white'
                      : b === 'BEARISH'
                      ? 'bg-red-600 text-white'
                      : 'bg-amber-500 text-[#060D1A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {b === 'BULLISH' ? 'Demo Bull' : b === 'BEARISH' ? 'Demo Bear' : 'Demo Range'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onManualRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101E38] hover:bg-[#172A4D] border border-[#1B2D4E] text-xs font-medium text-white whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Now</span>
          </button>
        </div>
      </div>

      {/* Combined Analysis + Overall OI Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Combined 11-Strike Verdict</span>
            <span
              className={`font-display text-lg font-bold ${
                signal.action === 'CALL BUY'
                  ? 'text-emerald-400'
                  : signal.action === 'PUT BUY'
                  ? 'text-red-400'
                  : 'text-amber-400'
              }`}
            >
              {signal.action}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Total PCR Ratio</span>
              <p
                className={`font-mono text-xl font-bold mt-0.5 tabular-nums ${
                  overallPCR >= 1.12
                    ? 'text-emerald-400'
                    : overallPCR <= 0.88
                    ? 'text-red-400'
                    : 'text-amber-400'
                }`}
              >
                {overallPCR.toFixed(2)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">OI Bias</span>
              <p className="font-mono text-sm font-semibold text-white mt-1.5">
                {overallPCR >= 1.12 ? 'Put Support' : overallPCR <= 0.88 ? 'Call Heavy' : 'Balanced'}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Overall Put OI</span>
              <span className="font-mono text-emerald-400 tabular-nums">
                {formatLakhs(totalPeOI)} ({totalPeChg >= 0 ? '+' : ''}
                {formatLakhs(totalPeChg)})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Overall Call OI</span>
              <span className="font-mono text-red-400 tabular-nums">
                {formatLakhs(totalCeOI)} ({totalCeChg >= 0 ? '+' : ''}
                {formatLakhs(totalCeChg)})
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full overflow-hidden bg-red-500/40 flex">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${peShare}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
              <span>PE Share {peShare.toFixed(1)}%</span>
              <span className="text-white font-semibold">Total PCR: {overallPCR.toFixed(2)}</span>
              <span>CE Share {(100 - peShare).toFixed(1)}%</span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1B2D4E] space-y-1.5 text-xs">
            {signal.reasons.slice(0, 4).map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{r}</span>
              </div>
            ))}
            {signal.conflicts.map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{c}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Indicators Panel */}
        <div className="lg:col-span-7 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5">
          <h3 className="font-display text-sm font-semibold text-white mb-4">
            Technical Indicators &amp; Institutional Context
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">VWAP</span>
              <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                {technicals.vwap.toFixed(1)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">EMA 9</span>
              <p className="font-mono text-sm font-semibold text-blue-400 mt-1 tabular-nums">
                {technicals.ema9.toFixed(1)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">RSI 14</span>
              <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                {technicals.rsi14.toFixed(1)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Volume Ratio</span>
              <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
                {technicals.volumeRatio.toFixed(2)}x
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Futures OI</span>
              <p className="font-mono text-sm font-semibold text-emerald-400 mt-1 tabular-nums">
                +{technicals.futuresOIChangePct.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Support 1 / 2</span>
              <p className="font-mono text-sm font-semibold text-slate-200 mt-1 tabular-nums">
                {technicals.support1} / {technicals.support2}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Resistance 1 / 2</span>
              <p className="font-mono text-sm font-semibold text-slate-200 mt-1 tabular-nums">
                {technicals.resistance1} / {technicals.resistance2}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">FII / DII Net</span>
              <p className="font-mono text-sm font-semibold text-emerald-400 mt-1 tabular-nums">
                +{technicals.fiiNetCr.toFixed(0)} / +{technicals.diiNetCr.toFixed(0)} Cr
              </p>
            </div>
          </div>

          {/* Hindi Voice Alert Console */}
          <div className="mt-5 pt-4 border-t border-[#1B2D4E]">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium mb-2.5">
              <Volume2 className="h-4 w-4 text-blue-400" />
              <span>Hindi Voice Alerts &amp; Mobile Notifications</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['CALL', 'CALL BUY'],
                  ['PUT', 'PUT BUY'],
                  ['NO_TRADE', 'NO TRADE'],
                  ['ENTRY', 'Entry Alert'],
                  ['TARGET', 'Target Hit'],
                  ['SL', 'Stop Loss'],
                  ['TSL', 'Trailing SL'],
                  ['EXIT', 'Exit Alert'],
                ] as const
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onTriggerVoice(kind, label)}
                  className="px-3 py-1.5 rounded-md bg-[#081226] hover:bg-[#172A4D] border border-[#1B2D4E] text-[11px] font-medium text-slate-200 whitespace-nowrap transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 11-Strike Option Chain Table */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-white">
            11-Strike Option Chain Matrix (CE · Strike · PE · PCR)
          </h3>
          <span className="text-xs text-amber-400">DEMO Data</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono tabular-nums min-w-[980px]">
            <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
              <tr>
                <th className="py-2.5 px-3 text-right">CE OI</th>
                <th className="py-2.5 px-3 text-right">OI Chg (%)</th>
                <th className="py-2.5 px-3 text-right">CE Vol (Chg)</th>
                <th className="py-2.5 px-3 text-right text-red-300">CE LTP</th>
                <th className="py-2.5 px-3 text-center text-white bg-[#101E38]">Strike</th>
                <th className="py-2.5 px-3 text-left text-emerald-300">PE LTP</th>
                <th className="py-2.5 px-3 text-right">PE Vol (Chg)</th>
                <th className="py-2.5 px-3 text-right">OI Chg (%)</th>
                <th className="py-2.5 px-3 text-right">PE OI</th>
                <th className="py-2.5 px-3 text-right">PCR (Chg)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442]">
              {chain.map((row) => (
                <tr
                  key={row.strike}
                  className={`transition-colors hover:bg-[#101E38]/80 ${
                    row.isATM ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <td className="py-2.5 px-3 text-right text-slate-200">{formatLakhs(row.ceOI)}</td>
                  <td
                    className={`py-2.5 px-3 text-right ${
                      row.ceOIChange >= 0 ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {row.ceOIChange >= 0 ? '+' : ''}
                    {formatLakhs(row.ceOIChange)} ({row.ceOIPct >= 0 ? '+' : ''}
                    {row.ceOIPct}%)
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-300">
                    {formatLakhs(row.ceVolume)}{' '}
                    <span className={row.ceVolChange >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      ({row.ceVolChange >= 0 ? '+' : ''}
                      {row.ceVolChange}%)
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-white">
                    ₹{row.ceLTP.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-white bg-[#101E38]">
                    {row.strike}
                    {row.isATM ? (
                      <span className="ml-1.5 text-[10px] font-sans text-blue-300">ATM</span>
                    ) : null}
                  </td>
                  <td className="py-2.5 px-3 text-left font-semibold text-white">
                    ₹{row.peLTP.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-300">
                    {formatLakhs(row.peVolume)}{' '}
                    <span className={row.peVolChange >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      ({row.peVolChange >= 0 ? '+' : ''}
                      {row.peVolChange}%)
                    </span>
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right ${
                      row.peOIChange >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {row.peOIChange >= 0 ? '+' : ''}
                    {formatLakhs(row.peOIChange)} ({row.peOIPct >= 0 ? '+' : ''}
                    {row.peOIPct}%)
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-200">{formatLakhs(row.peOI)}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`font-semibold ${
                        row.pcr >= 1.1 ? 'text-emerald-400' : row.pcr <= 0.9 ? 'text-red-400' : 'text-amber-400'
                      }`}
                    >
                      {row.pcr.toFixed(2)}
                    </span>{' '}
                    <span className={row.pcrChange >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                      ({row.pcrChange >= 0 ? '+' : ''}
                      {row.pcrChange.toFixed(2)})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
