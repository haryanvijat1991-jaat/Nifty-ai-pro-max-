import { ArrowUpRight, ArrowDownRight, Volume2, Unplug, ShieldAlert, ArrowRight } from 'lucide-react';
import { IntradayChart } from './IntradayChart';
import type {
  AppSection,
  BrokerApiStatus,
  IntradayPoint,
  MarketMetric,
  OptionStrikeRow,
  TechnicalSnapshot,
  TradingMode,
  TradingSignal,
} from '../types';
import { formatINR, formatLakhs } from '../utils/optionsEngine';

interface DashboardViewProps {
  mode: TradingMode;
  metrics: MarketMetric[];
  intraday: IntradayPoint[];
  liveSpot: number;
  chain: OptionStrikeRow[];
  signal: TradingSignal;
  technicals: TechnicalSnapshot;
  brokerStatus: BrokerApiStatus;
  demoPnl: number;
  livePnl: number;
  onNavigate: (section: AppSection) => void;
  onSpeakSignal: () => void;
  onSwitchMode: (mode: TradingMode) => void;
  onOpenPaperTradeFromSignal: () => void;
}

function statusLabel(status: MarketMetric['status']) {
  if (status === 'DEMO') return { text: 'DEMO', cls: 'text-amber-400' };
  if (status === 'LIVE') return { text: 'Live', cls: 'text-emerald-400' };
  if (status === 'DELAYED') return { text: 'Delayed', cls: 'text-amber-400' };
  return { text: 'Unavailable', cls: 'text-red-400' };
}

export function DashboardView({
  mode,
  metrics,
  intraday,
  liveSpot,
  chain,
  signal,
  technicals,
  brokerStatus,
  demoPnl,
  livePnl,
  onNavigate,
  onSpeakSignal,
  onSwitchMode,
  onOpenPaperTradeFromSignal,
}: DashboardViewProps) {
  const indiaIndices = metrics.filter((m) => m.category === 'india');
  const commodities = metrics.filter((m) => m.category === 'commodity');
  const globalIndices = metrics.filter((m) => m.category === 'global');
  const flows = metrics.filter((m) => m.category === 'flow');

  const totalCeOI = chain.reduce((a, r) => a + r.ceOI, 0);
  const totalPeOI = chain.reduce((a, r) => a + r.peOI, 0);
  const totalPCR = totalPeOI / Math.max(1, totalCeOI);
  const maxStrikeOI = Math.max(1, ...chain.flatMap((r) => [r.ceOI, r.peOI]));
  const maxCeStrike = chain.reduce((best, r) => (r.ceOI > best.ceOI ? r : best), chain[0]);
  const maxPeStrike = chain.reduce((best, r) => (r.peOI > best.peOI ? r : best), chain[0]);

  const pcrTone =
    totalPCR >= 1.12
      ? { label: 'Bullish', cls: 'text-emerald-400' }
      : totalPCR <= 0.88
      ? { label: 'Bearish', cls: 'text-red-400' }
      : { label: 'Balanced / Sideways', cls: 'text-amber-400' };

  const signalTone =
    signal.action === 'CALL BUY'
      ? { text: 'text-emerald-400', border: 'border-emerald-500/40', bg: 'bg-emerald-500/10' }
      : signal.action === 'PUT BUY'
      ? { text: 'text-red-400', border: 'border-red-500/40', bg: 'bg-red-500/10' }
      : { text: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/10' };

  return (
    <div className="space-y-6">
      {/* Honest Mode Banner */}
      {mode === 'LIVE' ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Unplug className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">
                LIVE MODE · {brokerStatus.provider} {brokerStatus.status}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {brokerStatus.message} Auto order execution is disabled — trade manually on Groww.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-3.5 py-2 rounded-lg bg-[#0B162C] border border-[#1B2D4E] hover:border-blue-500 text-xs font-medium text-white whitespace-nowrap"
            >
              Configure API
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('DEMO')}
              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#060D1A] text-xs font-semibold whitespace-nowrap"
            >
              Use Demo Mode
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-200">
            <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>DEMO MODE</strong> — Simulated market data &amp; virtual paper money only. Never presented as Live exchange data.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSwitchMode('LIVE')}
            className="text-xs font-medium text-amber-300 hover:text-white underline-offset-4 hover:underline whitespace-nowrap shrink-0 text-left sm:text-right"
          >
            Check Live Mode Status
          </button>
        </div>
      )}

      {/* Primary India Indices Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {indiaIndices.map((item) => {
          const st = statusLabel(item.status);
          const displayPrice = item.id === 'nifty50' && mode === 'DEMO' ? liveSpot : item.price;
          const up = item.change >= 0;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400 font-medium truncate">{item.label}</span>
                <span className={`font-medium shrink-0 ${st.cls}`}>{st.text}</span>
              </div>
              {item.status === 'UNAVAILABLE' ? (
                <div className="mt-3">
                  <p className="font-mono text-lg font-semibold text-slate-500">—</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">API Disconnected</p>
                </div>
              ) : (
                <div className="mt-3">
                  <p className="font-mono text-xl font-semibold text-white tabular-nums">
                    {displayPrice.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                  </p>
                  <div
                    className={`mt-1 flex items-center gap-1 text-xs font-mono tabular-nums ${
                      up ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                    <span>
                      {up ? '+' : ''}
                      {item.change.toFixed(1)} ({up ? '+' : ''}
                      {item.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Split: Groww-Style Line / Candle Chart + Active AI Signal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Nifty 50 Intraday Chart (Line &amp; Candle)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Smooth flowing live line like Groww · Toggle OHLC candlesticks anytime
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[11px] text-slate-400 block">Total PCR Ratio</span>
              <span className={`font-mono text-sm font-bold tabular-nums ${mode === 'LIVE' ? 'text-slate-500' : pcrTone.cls}`}>
                {mode === 'LIVE' ? '—' : `${totalPCR.toFixed(2)} (${pcrTone.label.split(' ')[0]})`}
              </span>
            </div>
          </div>
          <IntradayChart
            data={intraday}
            mode={mode}
            liveSpot={liveSpot}
            brokerName={brokerStatus.provider}
          />

          {/* Separate Mode P&L Footer Summary */}
          <div className="mt-4 pt-4 border-t border-[#1B2D4E] grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400">Demo Paper P&amp;L (Isolated)</span>
              <p
                className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                  demoPnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatINR(demoPnl)}
              </p>
            </div>
            <div className="border-l border-[#1B2D4E] pl-4">
              <span className="text-slate-400">Live Tracking P&amp;L (Isolated)</span>
              <p
                className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                  livePnl >= 0 ? 'text-slate-200' : 'text-red-400'
                }`}
              >
                {formatINR(livePnl)}
              </p>
            </div>
          </div>
        </div>

        {/* Signal Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs text-slate-400 font-medium">
                Trading Signal · {mode}
              </span>
              <span className="text-xs font-mono text-slate-500">
                Updated {signal.updatedAt}
              </span>
            </div>

            <div className={`rounded-xl border ${signalTone.border} ${signalTone.bg} p-4 mb-4`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`font-display text-2xl font-bold tracking-tight ${signalTone.text}`}>
                  {signal.action}
                </p>
                <span className="text-xs text-slate-300 font-mono tabular-nums">
                  Strength {signal.strength}%
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-1">
                {signal.instrument} · {signal.direction}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs border-b border-[#1B2D4E] pb-4 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Entry</span>
                <span className="font-mono text-white tabular-nums">
                  {signal.entryPrice ? `₹${signal.entryPrice.toFixed(2)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Stop Loss</span>
                <span className="font-mono text-red-400 tabular-nums">
                  {signal.stopLoss ? `₹${signal.stopLoss.toFixed(2)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target 1</span>
                <span className="font-mono text-emerald-400 tabular-nums">
                  {signal.target1 ? `₹${signal.target1.toFixed(2)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Trailing SL</span>
                <span className="font-mono text-amber-400 tabular-nums">
                  {signal.trailingSL ? `₹${signal.trailingSL.toFixed(2)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target 2</span>
                <span className="font-mono text-emerald-400 tabular-nums">
                  {signal.target2 ? `₹${signal.target2.toFixed(2)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">S1 / R1</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {signal.support ? `${signal.support} / ${signal.resistance}` : '—'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="text-slate-400 font-medium">Exit Guidance</p>
              <p className="text-slate-200 leading-relaxed">{signal.exitSignal}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSpeakSignal}
              className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#101E38] hover:bg-[#172A4D] border border-[#1B2D4E] text-xs font-medium text-white whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4 text-blue-400" />
              <span>Hindi Voice Alert</span>
            </button>
            <button
              type="button"
              onClick={onOpenPaperTradeFromSignal}
              disabled={mode === 'LIVE' || signal.action === 'NO TRADE'}
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-xs font-semibold text-white whitespace-nowrap transition-colors"
            >
              {mode === 'DEMO' ? 'Simulate Paper Trade' : 'Live Auto Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Nifty 50 Option Structure & Total PCR Ratio Panel */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Nifty 50 Option Structure · Total PCR &amp; 11-Strike OI Walls
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {mode === 'LIVE'
                ? `Waiting for authorized ${brokerStatus.provider} options chain stream.`
                : 'DEMO structure showing Put Support (Green) vs Call Resistance (Red) across ATM ±5 strikes.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('options')}
            className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            <span>Open Full Option Chain</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {mode === 'LIVE' ? (
          <div className="rounded-lg border border-dashed border-[#243B63] bg-[#081226] py-8 px-4 text-center text-xs text-slate-400">
            Option Structure &amp; Total PCR Ratio unavailable while {brokerStatus.provider} is disconnected.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400">Total PCR Ratio</span>
                <p className={`font-mono text-xl font-bold mt-1 tabular-nums ${pcrTone.cls}`}>
                  {totalPCR.toFixed(2)}
                </p>
                <span className="text-[11px] text-slate-400">{pcrTone.label}</span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400">Total Put OI / Call OI</span>
                <p className="font-mono text-sm font-semibold text-white mt-1.5 tabular-nums">
                  <span className="text-emerald-400">{formatLakhs(totalPeOI)}</span> /{' '}
                  <span className="text-red-400">{formatLakhs(totalCeOI)}</span>
                </p>
                <span className="text-[11px] text-slate-400">Combined 11 strikes</span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400">Max Put Support Wall</span>
                <p className="font-mono text-lg font-bold text-emerald-400 mt-1 tabular-nums">
                  {maxPeStrike.strike} PE
                </p>
                <span className="text-[11px] text-slate-400">OI {formatLakhs(maxPeStrike.peOI)}</span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400">Max Call Resistance Wall</span>
                <p className="font-mono text-lg font-bold text-red-400 mt-1 tabular-nums">
                  {maxCeStrike.strike} CE
                </p>
                <span className="text-[11px] text-slate-400">OI {formatLakhs(maxCeStrike.ceOI)}</span>
              </div>
            </div>

            {/* 11-Strike Dual OI Bar Visualizer */}
            <div className="space-y-1.5 pt-2">
              {chain.map((row) => {
                const peW = (row.peOI / maxStrikeOI) * 100;
                const ceW = (row.ceOI / maxStrikeOI) * 100;
                return (
                  <div
                    key={row.strike}
                    className={`grid grid-cols-11 items-center gap-2 text-[11px] font-mono tabular-nums py-1 px-2 rounded ${
                      row.isATM ? 'bg-blue-500/10' : ''
                    }`}
                  >
                    <div className="col-span-4 flex items-center justify-end gap-2">
                      <span className="text-emerald-300 hidden sm:inline">{formatLakhs(row.peOI)}</span>
                      <div className="w-full max-w-[180px] h-2.5 bg-[#060D1A] rounded-sm overflow-hidden flex justify-end">
                        <div className="h-full bg-emerald-500/85" style={{ width: `${peW}%` }} />
                      </div>
                    </div>
                    <div className="col-span-3 text-center font-semibold text-white whitespace-nowrap">
                      {row.strike}
                      {row.isATM ? <span className="ml-1 text-[10px] font-sans text-blue-300">ATM</span> : null}
                      <span className="ml-1.5 text-[10px] text-slate-400 hidden md:inline">
                        PCR {row.pcr.toFixed(2)}
                      </span>
                    </div>
                    <div className="col-span-4 flex items-center justify-start gap-2">
                      <div className="w-full max-w-[180px] h-2.5 bg-[#060D1A] rounded-sm overflow-hidden">
                        <div className="h-full bg-red-500/85" style={{ width: `${ceW}%` }} />
                      </div>
                      <span className="text-red-300 hidden sm:inline">{formatLakhs(row.ceOI)}</span>
                    </div>
                  </div>
                );
              })}
              <div className="flex justify-center gap-6 pt-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-emerald-500 inline-block" /> Put OI (Support)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-xs bg-red-500 inline-block" /> Call OI (Resistance)
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Global, Commodities & FII/DII */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-white">Global Indices</h3>
            <span className="text-xs text-slate-400">US &amp; Asia</span>
          </div>
          <div className="divide-y divide-[#1B2D4E]">
            {globalIndices.map((g) => {
              const st = statusLabel(g.status);
              const up = g.change >= 0;
              return (
                <div key={g.id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-200">{g.label}</p>
                    <p className={`text-[11px] ${st.cls}`}>{st.text}</p>
                  </div>
                  {g.status === 'UNAVAILABLE' ? (
                    <span className="font-mono text-slate-500">—</span>
                  ) : (
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-white">{g.price.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</p>
                      <p className={up ? 'text-emerald-400' : 'text-red-400'}>
                        {up ? '+' : ''}
                        {g.changePercent.toFixed(2)}%
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-white">
              Commodities, FX &amp; Institutional Flow
            </h3>
            <span className="text-xs text-slate-400">FII / DII</span>
          </div>
          <div className="divide-y divide-[#1B2D4E]">
            {[...commodities, ...flows].map((c) => {
              const st = statusLabel(c.status);
              const up = c.change >= 0;
              return (
                <div key={c.id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-slate-200">
                      {c.label} {c.unit ? <span className="text-slate-500">({c.unit})</span> : null}
                    </p>
                    <p className={`text-[11px] ${st.cls}`}>
                      {st.text}
                      {c.note ? ` · ${c.note}` : ''}
                    </p>
                  </div>
                  {c.status === 'UNAVAILABLE' || c.price === 0 ? (
                    <span className="font-mono text-slate-500">—</span>
                  ) : (
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-white">{c.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
                      <p className={up ? 'text-emerald-400' : 'text-red-400'}>
                        {c.category === 'flow'
                          ? `${up ? 'Net Buy' : 'Net Sell'}`
                          : `${up ? '+' : ''}${c.changePercent.toFixed(2)}%`}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Market Breadth Summary Strip */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400">Nifty 50 Breadth</span>
          <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
            {mode === 'LIVE' ? 'Unavailable' : `${technicals.advances} Adv / ${technicals.declines} Dec`}
          </p>
        </div>
        <div>
          <span className="text-slate-400">Top Sector</span>
          <p className="font-mono text-sm font-semibold text-emerald-400 mt-1 tabular-nums">
            {mode === 'LIVE' ? 'Unavailable' : `${technicals.topSector} +${technicals.topSectorPct.toFixed(2)}%`}
          </p>
        </div>
        <div>
          <span className="text-slate-400">Weakest Sector</span>
          <p className="font-mono text-sm font-semibold text-red-400 mt-1 tabular-nums">
            {mode === 'LIVE' ? 'Unavailable' : `${technicals.weakSector} ${technicals.weakSectorPct.toFixed(2)}%`}
          </p>
        </div>
        <div>
          <span className="text-slate-400">Total PCR / RSI 14</span>
          <p className="font-mono text-sm font-semibold text-white mt-1 tabular-nums">
            {mode === 'LIVE' ? 'Unavailable' : `${totalPCR.toFixed(2)} / ${technicals.rsi14.toFixed(1)}`}
          </p>
        </div>
      </div>
    </div>
  );
}
