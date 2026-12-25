import { useState } from 'react';
import { Unplug, CandlestickChart, TrendingUp } from 'lucide-react';
import type { IntradayPoint, TradingMode } from '../types';

interface IntradayChartProps {
  data: IntradayPoint[];
  mode: TradingMode;
  liveSpot?: number;
  brokerName?: string;
}

type ChartStyle = 'line' | 'candle';

export function IntradayChart({
  data,
  mode,
  liveSpot,
  brokerName = 'Shoonya / Groww API',
}: IntradayChartProps) {
  const [chartStyle, setChartStyle] = useState<ChartStyle>('line');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showOverlays, setShowOverlays] = useState(true);

  if (mode === 'LIVE') {
    return (
      <div className="h-[290px] flex flex-col items-center justify-center rounded-xl border border-dashed border-[#243B63] bg-[#081226] px-6 text-center">
        <Unplug className="h-8 w-8 text-amber-400 mb-3" />
        <p className="text-sm font-semibold text-white">Live Nifty 50 Chart Disconnected</p>
        <p className="text-xs text-slate-400 mt-1 max-w-md">
          Authorized {brokerName} feed is not connected. Demo candles and live line ticks are never shown on Live Mode.
        </p>
      </div>
    );
  }

  if (!data.length) {
    return null;
  }

  // Smoothly reflect latest live DEMO micro-tick inside final bar
  const renderedData: IntradayPoint[] =
    liveSpot !== undefined
      ? data.map((d, idx) => {
          if (idx !== data.length - 1) return d;
          const c = Number(liveSpot.toFixed(1));
          return {
            ...d,
            close: c,
            spot: c,
            high: Math.max(d.high, c),
            low: Math.min(d.low, c),
          };
        })
      : data;

  const width = 760;
  const height = 268;
  const padL = 56;
  const padR = 26;
  const padT = 18;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const refOpen = renderedData[0].open;
  const allValues =
    chartStyle === 'candle'
      ? renderedData.flatMap((d) => [d.high, d.low, ...(showOverlays ? [d.vwap, d.ema9] : [])])
      : renderedData.flatMap((d) => [d.close, refOpen, ...(showOverlays ? [d.vwap, d.ema9] : [])]);

  const minV = Math.min(...allValues) - 14;
  const maxV = Math.max(...allValues) + 14;
  const range = Math.max(1, maxV - minV);

  const stepX = innerW / Math.max(1, renderedData.length - 1);
  const getX = (i: number) => padL + i * stepX;
  const getY = (v: number) => padT + innerH - ((v - minV) / range) * innerH;

  const lastPoint = renderedData[renderedData.length - 1];
  const isUpDay = lastPoint.close >= refOpen;
  const lineColor = isUpDay ? '#00D09C' : '#EB5B3C'; // Groww signature green / coral red

  // Smooth cubic bezier path for Groww-style flowing line
  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const spotPts = renderedData.map((d, i) => ({ x: getX(i), y: getY(d.close) }));
  const smoothSpotPath = buildSmoothPath(spotPts);
  const areaPath = `${smoothSpotPath} L ${spotPts[spotPts.length - 1].x} ${padT + innerH} L ${spotPts[0].x} ${padT + innerH} Z`;
  const vwapPath = renderedData.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.vwap)}`).join(' ');
  const emaPath = renderedData.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.ema9)}`).join(' ');

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + range * t);
  const active = hoverIdx !== null ? renderedData[hoverIdx] : lastPoint;
  const activeUp = active.close >= active.open;
  const candleWidth = Math.max(6, Math.min(14, stepX * 0.56));
  const lastPt = spotPts[spotPts.length - 1];

  return (
    <div className="space-y-3">
      {/* Top Controls: Chart Style Switch (Line / Candle) + Overlays + Live Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
          <span className="text-slate-400 font-sans">
            {active.time}
          </span>
          {chartStyle === 'candle' ? (
            <>
              <span className="text-slate-300">O <strong className="text-white">{active.open.toFixed(1)}</strong></span>
              <span className="text-emerald-400">H <strong>{active.high.toFixed(1)}</strong></span>
              <span className="text-red-400">L <strong>{active.low.toFixed(1)}</strong></span>
              <span className={activeUp ? 'text-emerald-400' : 'text-red-400'}>
                C <strong>{active.close.toFixed(1)}</strong>
              </span>
            </>
          ) : (
            <>
              <span className={isUpDay ? 'text-[#00D09C]' : 'text-[#EB5B3C]'}>
                Spot <strong>{active.close.toFixed(1)}</strong>
              </span>
              <span className="text-slate-400">
                Open <span className="text-slate-200">{refOpen.toFixed(1)}</span>
              </span>
            </>
          )}
          {showOverlays && (
            <>
              <span className="text-amber-400">VWAP {active.vwap.toFixed(1)}</span>
              <span className="text-blue-400">EMA9 {active.ema9.toFixed(1)}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowOverlays((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap ${
              showOverlays
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                : 'bg-[#081226] border-[#1B2D4E] text-slate-400 hover:text-white'
            }`}
          >
            VWAP · EMA9
          </button>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E]">
            <button
              type="button"
              onClick={() => setChartStyle('line')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                chartStyle === 'line'
                  ? 'bg-[#172A4D] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Groww-style flowing live line chart"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Line</span>
            </button>
            <button
              type="button"
              onClick={() => setChartStyle('candle')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                chartStyle === 'candle'
                  ? 'bg-[#172A4D] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="OHLC Candlestick chart"
            >
              <CandlestickChart className="h-3.5 w-3.5" />
              <span>Candle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[268px] min-w-[460px]"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="growwLineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {gridTicks.map((tick, idx) => {
            const y = getY(tick);
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1B2D4E" strokeDasharray="3 4" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {tick.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Reference Previous/Open Dotted Baseline (like Groww) */}
          {chartStyle === 'line' && (
            <line
              x1={padL}
              y1={getY(refOpen)}
              x2={width - padR}
              y2={getY(refOpen)}
              stroke="#64748B"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.7"
            />
          )}

          {/* Optional Overlays */}
          {showOverlays && (
            <>
              <path d={vwapPath} fill="none" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="5 3" opacity="0.9" />
              <path d={emaPath} fill="none" stroke="#3B82F6" strokeWidth="1.4" opacity="0.9" />
            </>
          )}

          {/* Line Mode (Groww-style smooth flowing line + pulsing live tip dot) */}
          {chartStyle === 'line' ? (
            <g>
              <path d={areaPath} fill="url(#growwLineGrad)" style={{ transition: 'd 300ms ease-out' }} />
              <path
                d={smoothSpotPath}
                fill="none"
                stroke={lineColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Pulsing Groww-style live trailing marker */}
              <circle cx={lastPt.x} cy={lastPt.y} r="10" fill={lineColor} opacity="0.22">
                <animate attributeName="r" values="6;13;6" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.38;0.05;0.38" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle
                cx={lastPt.x}
                cy={lastPt.y}
                r="4.2"
                fill={lineColor}
                stroke="#0B162C"
                strokeWidth="2"
              />
            </g>
          ) : (
            /* OHLC Candlestick Mode */
            <g>
              {renderedData.map((d, i) => {
                const x = getX(i);
                const yHigh = getY(d.high);
                const yLow = getY(d.low);
                const yOpen = getY(d.open);
                const yClose = getY(d.close);
                const bullish = d.close >= d.open;
                const color = bullish ? '#00D09C' : '#EB5B3C';
                const bodyTop = Math.min(yOpen, yClose);
                const bodyH = Math.max(2.5, Math.abs(yClose - yOpen));
                return (
                  <g key={d.time}>
                    <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={color} strokeWidth="1.5" />
                    <rect
                      x={x - candleWidth / 2}
                      y={bodyTop}
                      width={candleWidth}
                      height={bodyH}
                      rx="1"
                      fill={color}
                      opacity={hoverIdx === i ? 1 : 0.9}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* X-axis timestamps & hover hit targets */}
          {renderedData.map((d, i) => (
            <g key={`axis-${d.time}`}>
              {(i % 4 === 0 || i === renderedData.length - 1) && (
                <text
                  x={getX(i)}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {d.time}
                </text>
              )}
              <rect
                x={getX(i) - stepX / 2}
                y={padT}
                width={stepX}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          ))}

          {/* Interactive Crosshair */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={getX(hoverIdx)}
                y1={padT}
                x2={getX(hoverIdx)}
                y2={padT + innerH}
                stroke="#64748B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={padL}
                y1={getY(renderedData[hoverIdx].close)}
                x2={width - padR}
                y2={getY(renderedData[hoverIdx].close)}
                stroke="#64748B"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.55"
              />
              <circle
                cx={getX(hoverIdx)}
                cy={getY(renderedData[hoverIdx].close)}
                r="4.5"
                fill={lineColor}
                stroke="#0B162C"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {chartStyle === 'line'
            ? 'Groww-style smooth live flowing line · Hover to inspect price'
            : 'OHLC Candlestick view · Green = Bullish, Red = Bearish'}
        </span>
        <span className="text-amber-400 font-medium">DEMO · Live micro-ticks active</span>
      </div>
    </div>
  );
}
