import React, { useState } from 'react';
import { Unplug, AlertTriangle } from 'lucide-react';
import type {
  OptionStrikeRow,
  PaperTrade,
  RiskSettings,
  TradingMode,
  TradingSignal,
} from '../types';
import { formatINR } from '../utils/optionsEngine';

interface PaperTradingViewProps {
  mode: TradingMode;
  trades: PaperTrade[];
  chain: OptionStrikeRow[];
  signal: TradingSignal;
  riskSettings: RiskSettings;
  onPlaceTrade: (trade: {
    instrument: string;
    optionType: 'CE' | 'PE';
    side: 'BUY' | 'SELL';
    strike: number;
    lots: number;
    entryPrice: number;
    target1: number;
    target2: number;
    stopLoss: number;
    trailingEnabled: boolean;
    signalSource: TradingSignal['action'];
  }) => void;
  onExitTrade: (id: string) => void;
}

export function PaperTradingView({
  mode,
  trades,
  chain,
  signal,
  riskSettings,
  onPlaceTrade,
  onExitTrade,
}: PaperTradingViewProps) {
  const atm = chain.find((c) => c.isATM) ?? chain[5];
  const [selectedStrike, setSelectedStrike] = useState<number>(atm?.strike ?? 24300);
  const [optType, setOptType] = useState<'CE' | 'PE'>('CE');
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lots, setLots] = useState<number>(riskSettings.defaultLots);
  const [trailingEnabled, setTrailingEnabled] = useState(true);

  const strikeRow = chain.find((c) => c.strike === selectedStrike) ?? atm;
  const estLtp = strikeRow ? (optType === 'CE' ? strikeRow.ceLTP : strikeRow.peLTP) : 120;
  const defaultT1 = Number((estLtp * (side === 'BUY' ? 1.18 : 0.82)).toFixed(2));
  const defaultT2 = Number((estLtp * (side === 'BUY' ? 1.36 : 0.64)).toFixed(2));
  const defaultSL = Number((estLtp * (side === 'BUY' ? 0.86 : 1.14)).toFixed(2));

  const modeTrades = trades.filter((t) => t.mode === mode);
  const openTrades = modeTrades.filter((t) => t.status === 'OPEN');
  const closedTrades = modeTrades.filter((t) => t.status !== 'OPEN');
  const totalPnl = modeTrades.reduce((sum, t) => sum + t.pnl, 0);
  const wins = closedTrades.filter((t) => t.pnl > 0).length;
  const accuracy = closedTrades.length ? (wins / closedTrades.length) * 100 : 0;
  const virtualCapital = 100000 + totalPnl;
  const dailyLossBreached = totalPnl <= -riskSettings.dailyLossLimit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'LIVE') return;
    onPlaceTrade({
      instrument: `NIFTY ${selectedStrike} ${optType}`,
      optionType: optType,
      side,
      strike: selectedStrike,
      lots: Math.max(1, lots),
      entryPrice: estLtp,
      target1: defaultT1,
      target2: defaultT2,
      stopLoss: defaultSL,
      trailingEnabled,
      signalSource: signal.action,
    });
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary (Strict Mode Isolation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-xs text-slate-400">
            {mode === 'DEMO' ? 'Virtual Capital (DEMO)' : 'Live Tracking Balance'}
          </span>
          <p className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
            {mode === 'DEMO' ? formatINR(virtualCapital) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-xs text-slate-400">{mode} Net P&amp;L (Isolated)</span>
          <p
            className={`font-mono text-xl font-bold mt-1 tabular-nums ${
              totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {formatINR(totalPnl)}
          </p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-xs text-slate-400">Signal Accuracy ({mode})</span>
          <p className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
            {closedTrades.length ? `${accuracy.toFixed(0)}%` : '—'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {wins} wins / {closedTrades.length} closed trades
          </p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-xs text-slate-400">Daily Loss Limit</span>
          <p className="font-mono text-xl font-bold text-amber-400 mt-1 tabular-nums">
            {formatINR(riskSettings.dailyLossLimit, 0)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {dailyLossBreached ? 'Limit Reached — Pause' : 'Within Risk Guardrail'}
          </p>
        </div>
      </div>

      {dailyLossBreached && mode === 'DEMO' && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 flex items-center gap-2.5 text-xs text-red-200">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
          <span>Daily loss limit reached. Review your trading discipline before opening more simulated positions.</span>
        </div>
      )}

      {mode === 'LIVE' ? (
        <div className="rounded-2xl border border-dashed border-red-500/40 bg-[#0B162C] p-10 text-center">
          <Unplug className="h-9 w-9 text-red-400 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-white">
            Live Mode Trade Journal (Isolated)
          </h3>
          <p className="text-xs text-slate-400 mt-2 max-w-lg mx-auto">
            Live trades and Demo trades never mix. Automatic order placement is disabled — Shoonya API must be connected for authorized analysis, and real execution is done manually on Groww.
          </p>
          <p className="text-xs font-mono text-slate-500 mt-4">
            Open Live Records: {openTrades.length} · Closed Live Records: {closedTrades.length}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Virtual Order Ticket */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-4 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4 h-fit"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Virtual Paper Order Ticket
              </h3>
              <p className="text-xs text-amber-400 mt-0.5">DEMO money only · Lot size = 75</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  side === 'BUY'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#060D1A] border border-[#1B2D4E] text-slate-400'
                }`}
              >
                Virtual BUY
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  side === 'SELL'
                    ? 'bg-red-600 text-white'
                    : 'bg-[#060D1A] border border-[#1B2D4E] text-slate-400'
                }`}
              >
                Virtual SELL
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Strike</label>
                <select
                  value={selectedStrike}
                  onChange={(e) => setSelectedStrike(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white"
                >
                  {chain.map((r) => (
                    <option key={r.strike} value={r.strike}>
                      {r.strike} {r.isATM ? '(ATM)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Option Type</label>
                <select
                  value={optType}
                  onChange={(e) => setOptType(e.target.value as 'CE' | 'PE')}
                  className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white"
                >
                  <option value="CE">CE (Call)</option>
                  <option value="PE">PE (Put)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Lots (Qty = {lots * 75})
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={lots}
                onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E] space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Est. Entry LTP</span>
                <span className="text-white">₹{estLtp.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Auto Target 1 / 2</span>
                <span className="text-emerald-400">
                  ₹{defaultT1.toFixed(1)} / ₹{defaultT2.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">Auto Stop Loss</span>
                <span className="text-red-400">₹{defaultSL.toFixed(1)}</span>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={trailingEnabled}
                onChange={(e) => setTrailingEnabled(e.target.checked)}
                className="rounded border-[#1B2D4E] accent-emerald-500"
              />
              <span>Enable Trailing Stop Loss ({riskSettings.trailingStopPts} pts step)</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
            >
              Execute Virtual {side} · {formatINR(estLtp * lots * 75, 0)}
            </button>
          </form>

          {/* Open Positions + History */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-white">
                  Open Paper Positions ({openTrades.length})
                </h3>
                <span className="text-xs text-amber-400">DEMO</span>
              </div>
              {openTrades.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No open positions. Place a virtual trade from the ticket or directly from the active signal.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono tabular-nums min-w-[680px]">
                    <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                      <tr>
                        <th className="py-2.5 px-4 text-left font-sans">Instrument</th>
                        <th className="py-2.5 px-3 text-right">Entry</th>
                        <th className="py-2.5 px-3 text-right">LTP</th>
                        <th className="py-2.5 px-3 text-right">T1 / SL / TSL</th>
                        <th className="py-2.5 px-3 text-right">P&amp;L</th>
                        <th className="py-2.5 px-4 text-right font-sans">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#152442]">
                      {openTrades.map((t) => (
                        <tr key={t.id}>
                          <td className="py-3 px-4 text-left font-sans">
                            <p className="font-semibold text-white">{t.instrument}</p>
                            <p className="text-[11px] text-slate-400">
                              {t.side} · {t.lots} lot ({t.lots * t.lotSize})
                            </p>
                          </td>
                          <td className="py-3 px-3 text-right text-slate-200">
                            ₹{t.entryPrice.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right text-white">
                            ₹{t.currentPrice.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-300">
                            {t.target1.toFixed(0)} / {t.stopLoss.toFixed(0)} / {t.trailingSL.toFixed(0)}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-semibold ${
                              t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {formatINR(t.pnl)}
                          </td>
                          <td className="py-3 px-4 text-right font-sans">
                            <button
                              type="button"
                              onClick={() => onExitTrade(t.id)}
                              className="px-3 py-1 rounded bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-[11px] font-medium text-red-300 whitespace-nowrap"
                            >
                              Exit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-white">
                  Demo Trading History ({closedTrades.length})
                </h3>
                <span className="text-xs text-slate-400">Isolated from Live</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono tabular-nums min-w-[680px]">
                  <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-sans">Instrument</th>
                      <th className="py-2.5 px-3 text-right">Entry</th>
                      <th className="py-2.5 px-3 text-right">Exit</th>
                      <th className="py-2.5 px-3 text-left font-sans">Outcome</th>
                      <th className="py-2.5 px-3 text-left font-sans">Closed At</th>
                      <th className="py-2.5 px-4 text-right">Realized P&amp;L</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#152442]">
                    {closedTrades.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 px-4 text-left font-sans text-white font-medium">
                          {t.instrument}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          ₹{t.entryPrice.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-200">
                          ₹{(t.exitPrice ?? t.currentPrice).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-left font-sans text-slate-300">
                          {t.status.replace(/_/g, ' ')}
                        </td>
                        <td className="py-2.5 px-3 text-left font-sans text-slate-400">
                          {t.closedAt ?? '—'}
                        </td>
                        <td
                          className={`py-2.5 px-4 text-right font-semibold ${
                            t.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {formatINR(t.pnl)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
