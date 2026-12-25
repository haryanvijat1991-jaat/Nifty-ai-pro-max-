import { useState } from 'react';
import { STOCK_RESEARCH_PROFILES, MUTUAL_FUND_PROFILES } from '../data/researchData';
import { formatINR } from '../utils/optionsEngine';

export function StockResearchView() {
  const [selectedSymbol, setSelectedSymbol] = useState(STOCK_RESEARCH_PROFILES[0].symbol);
  const stock =
    STOCK_RESEARCH_PROFILES.find((s) => s.symbol === selectedSymbol) ?? STOCK_RESEARCH_PROFILES[0];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Stock Fundamental Research</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Reference fundamental dataset · Growth, balance sheet, valuation, shareholding &amp; risks
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STOCK_RESEARCH_PROFILES.map((s) => (
            <button
              key={s.symbol}
              type="button"
              onClick={() => setSelectedSymbol(s.symbol)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                s.symbol === selectedSymbol
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#060D1A] border border-[#1B2D4E] text-slate-300 hover:text-white'
              }`}
            >
              {s.symbol}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#1B2D4E]">
              <div>
                <h3 className="font-display text-xl font-bold text-white">{stock.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {stock.symbol} · {stock.sector} · Market Cap ₹{stock.marketCapCr.toLocaleString('en-IN')} Cr
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <p className="text-xl font-bold text-white">₹{stock.price.toFixed(1)}</p>
                <p
                  className={`text-xs font-sans font-medium ${
                    stock.riskRanking === 'Low'
                      ? 'text-emerald-400'
                      : stock.riskRanking === 'Moderate'
                      ? 'text-amber-400'
                      : 'text-red-400'
                  }`}
                >
                  Risk Ranking: {stock.riskRanking}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 text-xs font-mono tabular-nums">
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">Sales Growth (3Y)</span>
                <p className="text-sm font-semibold text-emerald-400 mt-1">{stock.salesGrowth3Y}%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">Profit Growth (3Y)</span>
                <p className="text-sm font-semibold text-emerald-400 mt-1">{stock.profitGrowth3Y}%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">ROE / ROCE</span>
                <p className="text-sm font-semibold text-white mt-1">
                  {stock.roe}% / {stock.roce}%
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">Debt / Equity</span>
                <p className="text-sm font-semibold text-white mt-1">{stock.debtToEquity.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">Free Cash Flow</span>
                <p className="text-sm font-semibold text-white mt-1">
                  ₹{stock.freeCashFlowCr.toLocaleString('en-IN')} Cr
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">P/E vs Sector P/E</span>
                <p className="text-sm font-semibold text-white mt-1">
                  {stock.peRatio} / {stock.sectorPE}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">P/B Ratio</span>
                <p className="text-sm font-semibold text-white mt-1">{stock.pbRatio}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
                <span className="text-slate-400 font-sans">Promoter Pledge</span>
                <p className="text-sm font-semibold text-emerald-400 mt-1">{stock.promoterPledge}%</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4 text-sm">
            <div>
              <h4 className="font-display text-sm font-semibold text-white">Growth Outlook</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{stock.growthOutlook}</p>
            </div>
            <div className="pt-3 border-t border-[#1B2D4E]">
              <h4 className="font-display text-sm font-semibold text-white">Forward Estimates</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{stock.estimatesSummary}</p>
            </div>
            <div className="pt-3 border-t border-[#1B2D4E]">
              <h4 className="font-display text-sm font-semibold text-white">Key Risks</h4>
              <ul className="mt-1.5 space-y-1 text-xs text-red-300 list-disc list-inside">
                {stock.keyRisks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Shareholding Breakdown */}
        <div className="lg:col-span-4 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4 h-fit">
          <h3 className="font-display text-sm font-semibold text-white">Shareholding Pattern</h3>
          <div className="space-y-3 text-xs">
            {[
              { label: 'Promoter Holding', value: stock.promoterHolding, color: 'bg-blue-500' },
              { label: 'FII Holding', value: stock.fiiHolding, color: 'bg-emerald-500' },
              { label: 'DII Holding', value: stock.diiHolding, color: 'bg-amber-500' },
              {
                label: 'Public & Others',
                value: Math.max(0, 100 - stock.promoterHolding - stock.fiiHolding - stock.diiHolding),
                color: 'bg-slate-500',
              },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between font-mono tabular-nums">
                  <span className="font-sans text-slate-300">{row.label}</span>
                  <span className="text-white">{row.value.toFixed(1)}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#060D1A] overflow-hidden">
                  <div className={`h-full ${row.color}`} style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 pt-3 border-t border-[#1B2D4E]">
            Disclaimer: Fundamental figures are illustrative reference snapshots and do not constitute SEBI-registered investment advice.
          </p>
        </div>
      </div>
    </div>
  );
}

export function MutualFundView() {
  const [selectedId, setSelectedId] = useState(MUTUAL_FUND_PROFILES[0].id);
  const [investMode, setInvestMode] = useState<'SIP' | 'LUMPSUM'>('SIP');
  const [amount, setAmount] = useState(10000);
  const [years, setYears] = useState(10);

  const fund = MUTUAL_FUND_PROFILES.find((f) => f.id === selectedId) ?? MUTUAL_FUND_PROFILES[0];
  const annualRate = (fund.return5Y || fund.return3Y) / 100;

  let invested = 0;
  let futureValue = 0;
  if (investMode === 'SIP') {
    const months = years * 12;
    const r = annualRate / 12;
    invested = amount * months;
    futureValue = amount * (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
  } else {
    invested = amount;
    futureValue = amount * Math.pow(1 + annualRate, years);
  }
  const estGain = futureValue - invested;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5">
        <h2 className="font-display text-lg font-bold text-white">Mutual Fund Research &amp; Calculator</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          SIP &amp; Lump Sum projections · 1, 3, 5, 10Y returns · Expense ratio, drawdown &amp; rolling consistency
        </p>
      </div>

      {/* SIP / Lump Sum Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-white">Projection Calculator</h3>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#060D1A] border border-[#1B2D4E]">
              {(['SIP', 'LUMPSUM'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setInvestMode(m);
                    setAmount(m === 'SIP' ? 10000 : 100000);
                  }}
                  className={`px-3 py-1 rounded text-[11px] font-medium whitespace-nowrap ${
                    investMode === m ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m === 'SIP' ? 'SIP' : 'Lump Sum'}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-300">
            Selected Fund: <span className="text-white font-semibold">{fund.name}</span>
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">
                  {investMode === 'SIP' ? 'Monthly SIP Amount' : 'One-Time Amount'}
                </span>
                <span className="font-mono text-white">{formatINR(amount, 0)}</span>
              </div>
              <input
                type="range"
                min={investMode === 'SIP' ? 1000 : 10000}
                max={investMode === 'SIP' ? 100000 : 2500000}
                step={investMode === 'SIP' ? 1000 : 10000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-400">Horizon (Years)</span>
                <span className="font-mono text-white">{years} yrs</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#1B2D4E] space-y-2 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400 font-sans">Invested Capital</span>
              <span className="text-slate-200">{formatINR(invested, 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-sans">Assumed Return (5Y Hist.)</span>
              <span className="text-blue-400">{(annualRate * 100).toFixed(1)}% CAGR</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-sans">Estimated Gains</span>
              <span className="text-emerald-400">{formatINR(estGain, 0)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#1B2D4E] text-sm font-bold">
              <span className="text-white font-sans">Projected Value</span>
              <span className="text-emerald-400">{formatINR(futureValue, 0)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-[#1B2D4E] pb-4">
            <div>
              <h3 className="font-display text-base font-bold text-white">{fund.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {fund.category} · Manager: {fund.fundManager} · AUM ₹{fund.aumCr.toLocaleString('en-IN')} Cr
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-sm font-semibold text-white">NAV ₹{fund.nav.toFixed(2)}</p>
              <p className="text-[11px] text-slate-400">Expense {fund.expenseRatio}%</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">1Y Return</span>
              <p className="text-sm font-semibold text-emerald-400 mt-1">{fund.return1Y}%</p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">3Y CAGR</span>
              <p className="text-sm font-semibold text-emerald-400 mt-1">{fund.return3Y}%</p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">5Y CAGR</span>
              <p className="text-sm font-semibold text-emerald-400 mt-1">{fund.return5Y}%</p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">10Y CAGR</span>
              <p className="text-sm font-semibold text-emerald-400 mt-1">
                {fund.return10Y !== null ? `${fund.return10Y}%` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">Volatility (Std Dev)</span>
              <p className="text-sm font-semibold text-white mt-1">{fund.volatilityPct}%</p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">Max Drawdown</span>
              <p className="text-sm font-semibold text-red-400 mt-1">{fund.maxDrawdownPct}%</p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400 font-sans">3Y Rolling Avg</span>
              <p className="text-sm font-semibold text-blue-400 mt-1">{fund.rolling3YAvg}%</p>
            </div>
          </div>

          <div className="text-xs text-slate-300 pt-2">
            <span className="text-slate-400 font-medium">Performance Consistency: </span>
            {fund.consistencyNote}
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[820px]">
            <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
              <tr>
                <th className="py-2.5 px-4 text-left">Mutual Fund</th>
                <th className="py-2.5 px-3 text-left">Category</th>
                <th className="py-2.5 px-3 text-right">1Y</th>
                <th className="py-2.5 px-3 text-right">3Y</th>
                <th className="py-2.5 px-3 text-right">5Y</th>
                <th className="py-2.5 px-3 text-right">10Y</th>
                <th className="py-2.5 px-3 text-right">Exp Ratio</th>
                <th className="py-2.5 px-4 text-right">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442] font-mono tabular-nums">
              {MUTUAL_FUND_PROFILES.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => setSelectedId(f.id)}
                  className={`cursor-pointer transition-colors hover:bg-[#101E38] ${
                    f.id === selectedId ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-left font-sans font-medium text-white">{f.name}</td>
                  <td className="py-3 px-3 text-left font-sans text-slate-300">{f.category}</td>
                  <td className="py-3 px-3 text-right text-emerald-400">{f.return1Y}%</td>
                  <td className="py-3 px-3 text-right text-emerald-400">{f.return3Y}%</td>
                  <td className="py-3 px-3 text-right text-emerald-400">{f.return5Y}%</td>
                  <td className="py-3 px-3 text-right text-emerald-400">
                    {f.return10Y !== null ? `${f.return10Y}%` : '—'}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-200">{f.expenseRatio}%</td>
                  <td className="py-3 px-4 text-right font-sans text-amber-300">{f.riskLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
