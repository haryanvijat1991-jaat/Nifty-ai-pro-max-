import { useMemo, useState } from 'react';
import { Search, LayoutGrid, Table2 } from 'lucide-react';
import type { Nifty50Stock, TradingMode } from '../types';
import { SECTORS } from '../data/nifty50Data';

interface ScannerViewProps {
  mode: TradingMode;
  stocks: Nifty50Stock[];
}

type SortKey = 'weight' | 'changePct' | 'contributionPts' | 'volumeLakhs' | 'relativeStrength';

export function ScannerView({ mode, stocks }: ScannerViewProps) {
  const [view, setView] = useState<'heatmap' | 'table'>('heatmap');
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('weight');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stocks
      .filter((s) => (sector === 'ALL' ? true : s.sector === sector))
      .filter(
        (s) =>
          !q ||
          s.symbol.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.sector.toLowerCase().includes(q)
      )
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [stocks, search, sector, sortBy]);

  const heatmapTileClass = (stock: Nifty50Stock) => {
    if (mode === 'LIVE') {
      return 'bg-amber-500/20 border-amber-500/40 text-amber-200';
    }
    if (stock.changePct >= 1.2) return 'bg-emerald-600/35 border-emerald-500/50 text-emerald-100';
    if (stock.changePct > 0.15) return 'bg-emerald-600/20 border-emerald-500/35 text-emerald-200';
    if (stock.changePct <= -1.0) return 'bg-red-600/35 border-red-500/50 text-red-100';
    if (stock.changePct < -0.15) return 'bg-red-600/20 border-red-500/35 text-red-200';
    return 'bg-slate-700/35 border-slate-500/40 text-slate-200';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Nifty 50 Stock Scanner · All {stocks.length} Constituents
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {mode === 'LIVE'
                ? 'Live exchange feed unavailable — Heatmap marked Yellow (Unavailable / Delayed).'
                : 'DEMO simulation · Contribution, delivery %, futures OI, and relative strength.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#060D1A] border border-[#1B2D4E] w-fit">
            <button
              type="button"
              onClick={() => setView('heatmap')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                view === 'heatmap' ? 'bg-[#172A4D] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Heatmap</span>
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                view === 'table' ? 'bg-[#172A4D] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Scanner Table</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search symbol, company, or sector..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Sectors</option>
              {SECTORS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="weight">Sort: Index Weight</option>
              <option value="changePct">Sort: % Change</option>
              <option value="contributionPts">Sort: Nifty Contribution</option>
              <option value="volumeLakhs">Sort: Volume</option>
              <option value="relativeStrength">Sort: Relative Strength</option>
            </select>
          </div>
        </div>

        {/* Mandatory Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-300 pt-1">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 inline-block" /> Green = Rising
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-500 inline-block" /> Red = Falling
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-500 inline-block" /> Grey = Neutral
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400 inline-block" /> Yellow = Unavailable / Delayed
          </span>
        </div>
      </div>

      {view === 'heatmap' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-2.5">
          {filtered.map((stock) => (
            <div
              key={stock.symbol}
              className={`rounded-lg border p-2.5 flex flex-col justify-between min-h-[82px] ${heatmapTileClass(
                stock
              )}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold truncate">{stock.symbol}</span>
                <span className="text-[10px] font-mono opacity-80">{stock.weight.toFixed(1)}%</span>
              </div>
              <div className="mt-2 font-mono tabular-nums">
                {mode === 'LIVE' ? (
                  <p className="text-[10px] font-medium">Unavailable</p>
                ) : (
                  <>
                    <p className="text-xs font-semibold">
                      {stock.changePct >= 0 ? '+' : ''}
                      {stock.changePct.toFixed(2)}%
                    </p>
                    <p className="text-[10px] opacity-85">
                      {stock.contributionPts >= 0 ? '+' : ''}
                      {stock.contributionPts.toFixed(1)} pts
                    </p>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[960px]">
              <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Symbol / Company</th>
                  <th className="py-2.5 px-3 text-left">Sector</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-right">% Chg</th>
                  <th className="py-2.5 px-3 text-right">Vol (L)</th>
                  <th className="py-2.5 px-3 text-right">Delivery %</th>
                  <th className="py-2.5 px-3 text-right">Fut OI %</th>
                  <th className="py-2.5 px-3 text-right">RS</th>
                  <th className="py-2.5 px-3 text-right">Sector Str</th>
                  <th className="py-2.5 px-3 text-right">Weight %</th>
                  <th className="py-2.5 px-4 text-right">Contribution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152442] font-mono tabular-nums">
                {filtered.map((s) => (
                  <tr key={s.symbol} className="hover:bg-[#101E38]/80">
                    <td className="py-2.5 px-4 text-left font-sans">
                      <p className="font-semibold text-white">{s.symbol}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[190px]">{s.name}</p>
                    </td>
                    <td className="py-2.5 px-3 text-left font-sans text-slate-300">{s.sector}</td>
                    <td className="py-2.5 px-3 text-right text-white">
                      {mode === 'LIVE' ? '—' : `₹${s.price.toFixed(1)}`}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-semibold ${
                        mode === 'LIVE'
                          ? 'text-amber-400'
                          : s.changePct > 0.15
                          ? 'text-emerald-400'
                          : s.changePct < -0.15
                          ? 'text-red-400'
                          : 'text-slate-300'
                      }`}
                    >
                      {mode === 'LIVE'
                        ? 'Unavailable'
                        : `${s.changePct >= 0 ? '+' : ''}${s.changePct.toFixed(2)}%`}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-300">
                      {mode === 'LIVE' ? '—' : s.volumeLakhs.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-300">
                      {mode === 'LIVE' || s.deliveryPct === null ? '—' : `${s.deliveryPct.toFixed(1)}%`}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right ${
                        mode === 'LIVE' || s.futuresOIPct === null
                          ? 'text-slate-500'
                          : s.futuresOIPct >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      {mode === 'LIVE' || s.futuresOIPct === null
                        ? '—'
                        : `${s.futuresOIPct >= 0 ? '+' : ''}${s.futuresOIPct.toFixed(1)}%`}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-200">
                      {mode === 'LIVE' ? '—' : s.relativeStrength}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-200">
                      {mode === 'LIVE' ? '—' : s.sectorStrength}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{s.weight.toFixed(2)}%</td>
                    <td
                      className={`py-2.5 px-4 text-right font-semibold ${
                        mode === 'LIVE'
                          ? 'text-slate-500'
                          : s.contributionPts >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      {mode === 'LIVE'
                        ? '—'
                        : `${s.contributionPts >= 0 ? '+' : ''}${s.contributionPts.toFixed(1)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
