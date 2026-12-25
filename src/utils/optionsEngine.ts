import type {
  IntradayPoint,
  MarketMetric,
  OptionStrikeRow,
  TechnicalSnapshot,
  TradingMode,
  TradingSignal,
} from '../types';

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function roundTo50(n: number): number {
  return Math.round(n / 50) * 50;
}

export function generateDemoMarketMetrics(niftySpot: number, niftyChange: number): MarketMetric[] {
  const niftyPct = (niftyChange / (niftySpot - niftyChange)) * 100;
  return [
    { id: 'nifty50', symbol: 'NIFTY 50', label: 'Nifty 50', category: 'india', price: niftySpot, change: niftyChange, changePercent: niftyPct, status: 'DEMO' },
    { id: 'banknifty', symbol: 'BANKNIFTY', label: 'Bank Nifty', category: 'india', price: 52340 + niftyChange * 2.15, change: niftyChange * 2.15 + 48, changePercent: (niftyChange * 2.15 + 48) / 52100 * 100, status: 'DEMO' },
    { id: 'sensex', symbol: 'SENSEX', label: 'Sensex', category: 'india', price: 80420 + niftyChange * 3.2, change: niftyChange * 3.2 + 20, changePercent: (niftyChange * 3.2 + 20) / 80100 * 100, status: 'DEMO' },
    { id: 'niftyfut', symbol: 'NIFTY FUT', label: 'Nifty Futures', category: 'india', price: niftySpot + 64.5, change: niftyChange + 8.5, changePercent: ((niftyChange + 8.5) / (niftySpot + 56)) * 100, note: 'Near Month', status: 'DEMO' },
    { id: 'giftnifty', symbol: 'GIFT NIFTY', label: 'GIFT Nifty', category: 'india', price: niftySpot + 72.0, change: niftyChange + 12.0, changePercent: ((niftyChange + 12) / (niftySpot + 60)) * 100, status: 'DEMO' },
    { id: 'gold', symbol: 'GOLD', label: 'Gold (MCX)', category: 'commodity', price: 76420, change: 310, changePercent: 0.41, unit: '₹/10g', status: 'DEMO' },
    { id: 'crude', symbol: 'CRUDE OIL', label: 'Crude Oil', category: 'commodity', price: 5984, change: -42, changePercent: -0.7, unit: '₹/bbl', status: 'DEMO' },
    { id: 'usdinr', symbol: 'USD/INR', label: 'USD / INR', category: 'commodity', price: 84.72, change: 0.08, changePercent: 0.09, unit: '₹', status: 'DEMO' },
    { id: 'sp500', symbol: 'SPX', label: 'S&P 500', category: 'global', price: 5984.2, change: 28.6, changePercent: 0.48, status: 'DEMO' },
    { id: 'nasdaq', symbol: 'IXIC', label: 'Nasdaq', category: 'global', price: 19624.8, change: 112.4, changePercent: 0.58, status: 'DEMO' },
    { id: 'dow', symbol: 'DJI', label: 'Dow Jones', category: 'global', price: 43218.5, change: 146.2, changePercent: 0.34, status: 'DEMO' },
    { id: 'nikkei', symbol: 'N225', label: 'Nikkei 225', category: 'global', price: 39148.0, change: -84.0, changePercent: -0.21, status: 'DEMO' },
    { id: 'hangseng', symbol: 'HSI', label: 'Hang Seng', category: 'global', price: 19842.5, change: 164.0, changePercent: 0.83, status: 'DEMO' },
    { id: 'fii', symbol: 'FII NET', label: 'FII Cash Flow', category: 'flow', price: 1842.6, change: 1842.6, changePercent: 0, unit: '₹ Cr', note: 'Net Buy', status: 'DEMO' },
    { id: 'dii', symbol: 'DII NET', label: 'DII Cash Flow', category: 'flow', price: 1216.4, change: 1216.4, changePercent: 0, unit: '₹ Cr', note: 'Net Buy', status: 'DEMO' },
  ];
}

export function generateDisconnectedLiveMetrics(): MarketMetric[] {
  return [
    { id: 'nifty50', symbol: 'NIFTY 50', label: 'Nifty 50', category: 'india', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'banknifty', symbol: 'BANKNIFTY', label: 'Bank Nifty', category: 'india', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'sensex', symbol: 'SENSEX', label: 'Sensex', category: 'india', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'niftyfut', symbol: 'NIFTY FUT', label: 'Nifty Futures', category: 'india', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'giftnifty', symbol: 'GIFT NIFTY', label: 'GIFT Nifty', category: 'india', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'gold', symbol: 'GOLD', label: 'Gold (MCX)', category: 'commodity', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'crude', symbol: 'CRUDE OIL', label: 'Crude Oil', category: 'commodity', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'usdinr', symbol: 'USD/INR', label: 'USD / INR', category: 'commodity', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'sp500', symbol: 'SPX', label: 'S&P 500', category: 'global', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'nasdaq', symbol: 'IXIC', label: 'Nasdaq', category: 'global', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'dow', symbol: 'DJI', label: 'Dow Jones', category: 'global', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'nikkei', symbol: 'N225', label: 'Nikkei 225', category: 'global', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'hangseng', symbol: 'HSI', label: 'Hang Seng', category: 'global', price: 0, change: 0, changePercent: 0, status: 'UNAVAILABLE' },
    { id: 'fii', symbol: 'FII NET', label: 'FII Cash Flow', category: 'flow', price: 0, change: 0, changePercent: 0, status: 'DELAYED' },
    { id: 'dii', symbol: 'DII NET', label: 'DII Cash Flow', category: 'flow', price: 0, change: 0, changePercent: 0, status: 'DELAYED' },
  ];
}

export function generateIntradaySeries(currentSpot: number, prevCloseOffset = 112): IntradayPoint[] {
  const times = [
    '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00',
    '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', '12:45', '13:00',
    '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00',
  ];
  const baseOpen = currentSpot - prevCloseOffset;
  let prevClose = baseOpen;
  let cumPV = 0;
  let cumV = 0;
  let ema = baseOpen;

  return times.map((time, idx) => {
    const progress = idx / (times.length - 1);
    const wave = Math.sin(idx * 0.62) * 24 + Math.cos(idx * 1.1) * 11 + (idx > 14 ? 26 : 0);
    const targetClose =
      idx === times.length - 1
        ? currentSpot
        : baseOpen + (currentSpot - baseOpen) * progress + wave * (1 - progress * 0.65);

    const open = prevClose;
    const close = Number(targetClose.toFixed(1));
    const spread = Math.max(8, Math.abs(close - open));
    const high = Number((Math.max(open, close) + 6 + (idx % 3) * 4.2 + spread * 0.18).toFixed(1));
    const low = Number((Math.min(open, close) - 6 - ((idx + 1) % 3) * 4.0 - spread * 0.16).toFixed(1));
    prevClose = close;

    const volume = Math.round(22 + ((idx * 7) % 24) + (idx < 3 || idx > 20 ? 18 : 0));
    cumPV += close * volume;
    cumV += volume;
    const vwap = cumPV / cumV;
    const k = 2 / (9 + 1);
    ema = close * k + ema * (1 - k);

    return {
      time,
      open: Number(open.toFixed(1)),
      high,
      low,
      close,
      spot: close,
      vwap: Number(vwap.toFixed(1)),
      ema9: Number(ema.toFixed(1)),
      volume,
    };
  });
}

// ATM + 5 above + 5 below = 11 strikes exactly
export function generate11StrikeOptionsChain(
  spot: number,
  bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL'
): OptionStrikeRow[] {
  const atm = roundTo50(spot);
  const rows: OptionStrikeRow[] = [];

  for (let offset = -5; offset <= 5; offset++) {
    const strike = atm + offset * 50;
    const moneyness = spot - strike; // positive means ITM CE
    const timeValue = Math.max(22, 138 - Math.abs(offset) * 19 + rand(-4, 4));
    const ceLTP = Number(Math.max(4.5, Math.max(0, moneyness) + timeValue * (offset > 0 ? 0.78 : 1.0)).toFixed(2));
    const peLTP = Number(Math.max(4.5, Math.max(0, -moneyness) + timeValue * (offset < 0 ? 0.78 : 1.0)).toFixed(2));

    const distFactor = 1.45 - Math.abs(offset) * 0.11;
    const biasCeMult = bias === 'BULLISH' ? 0.86 : bias === 'BEARISH' ? 1.28 : 1.02;
    const biasPeMult = bias === 'BULLISH' ? 1.32 : bias === 'BEARISH' ? 0.82 : 1.0;

    const ceOI = Math.round((3200000 + rand(200000, 1400000)) * distFactor * biasCeMult);
    const peOI = Math.round((3300000 + rand(200000, 1400000)) * distFactor * biasPeMult);

    const ceOIChange = Math.round(
      ceOI * (bias === 'BULLISH' ? rand(-0.04, 0.08) : bias === 'BEARISH' ? rand(0.08, 0.22) : rand(-0.05, 0.09))
    );
    const peOIChange = Math.round(
      peOI * (bias === 'BULLISH' ? rand(0.11, 0.26) : bias === 'BEARISH' ? rand(-0.05, 0.06) : rand(-0.04, 0.09))
    );

    const ceOIPct = Number(((ceOIChange / Math.max(1, ceOI - ceOIChange)) * 100).toFixed(1));
    const peOIPct = Number(((peOIChange / Math.max(1, peOI - peOIChange)) * 100).toFixed(1));

    const ceVolume = Math.round(ceOI * rand(2.1, 3.8));
    const peVolume = Math.round(peOI * rand(2.0, 3.9));
    const ceVolChange = Number(rand(-8, 28).toFixed(1));
    const peVolChange = Number(rand(-6, 31).toFixed(1));

    const pcr = Number((peOI / Math.max(1, ceOI)).toFixed(2));
    const pcrChange = Number(
      (bias === 'BULLISH' ? rand(0.04, 0.16) : bias === 'BEARISH' ? rand(-0.15, -0.03) : rand(-0.04, 0.04)).toFixed(2)
    );

    rows.push({
      strike,
      isATM: offset === 0,
      ceOI,
      ceOIChange,
      ceOIPct,
      ceVolume,
      ceVolChange,
      ceLTP,
      cePrevLTP: Number((ceLTP * (1 + rand(-0.06, 0.06))).toFixed(2)),
      peLTP,
      pePrevLTP: Number((peLTP * (1 + rand(-0.06, 0.06))).toFixed(2)),
      peVolume,
      peVolChange,
      peOI,
      peOIChange,
      peOIPct,
      pcr,
      pcrChange,
    });
  }

  return rows;
}

export function evaluateTradingSignal(
  spot: number,
  chain: OptionStrikeRow[],
  tech: TechnicalSnapshot,
  mode: TradingMode
): TradingSignal {
  const updatedAt = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (mode === 'LIVE') {
    return {
      action: 'NO TRADE',
      direction: 'Sideways / Conflicting',
      instrument: 'Live Feed Disconnected',
      entryPrice: 0,
      target1: 0,
      target2: 0,
      stopLoss: 0,
      trailingSL: 0,
      exitSignal: 'Do not place trades — Authorized Shoonya API is disconnected.',
      strength: 0,
      reasons: [],
      conflicts: ['Live Options Chain and Spot WebSocket are disconnected. Zero Live signals are generated.'],
      support: 0,
      resistance: 0,
      updatedAt,
      mode: 'LIVE',
    };
  }

  const totalCeOI = chain.reduce((a, r) => a + r.ceOI, 0);
  const totalPeOI = chain.reduce((a, r) => a + r.peOI, 0);
  const totalCeChg = chain.reduce((a, r) => a + r.ceOIChange, 0);
  const totalPeChg = chain.reduce((a, r) => a + r.peOIChange, 0);
  const overallPCR = totalPeOI / Math.max(1, totalCeOI);
  const atmRow = chain.find((r) => r.isATM) ?? chain[5];

  const bullReasons: string[] = [];
  const bearReasons: string[] = [];
  const conflicts: string[] = [];

  if (spot > tech.vwap) bullReasons.push(`Spot (${spot.toFixed(1)}) trading above VWAP (${tech.vwap.toFixed(1)})`);
  else bearReasons.push(`Spot (${spot.toFixed(1)}) trading below VWAP (${tech.vwap.toFixed(1)})`);

  if (spot > tech.ema9) bullReasons.push(`Price holding above EMA 9 (${tech.ema9.toFixed(1)})`);
  else bearReasons.push(`Price below EMA 9 (${tech.ema9.toFixed(1)})`);

  if (tech.rsi14 >= 54 && tech.rsi14 <= 74) bullReasons.push(`RSI 14 bullish momentum (${tech.rsi14.toFixed(1)})`);
  else if (tech.rsi14 <= 46 && tech.rsi14 >= 26) bearReasons.push(`RSI 14 bearish pressure (${tech.rsi14.toFixed(1)})`);
  else conflicts.push(`RSI 14 neutral or stretched (${tech.rsi14.toFixed(1)})`);

  if (overallPCR >= 1.12) bullReasons.push(`Put-heavy Options PCR (${overallPCR.toFixed(2)}) supports upside`);
  else if (overallPCR <= 0.88) bearReasons.push(`Call-heavy Options PCR (${overallPCR.toFixed(2)}) caps upside`);
  else conflicts.push(`PCR in balanced zone (${overallPCR.toFixed(2)})`);

  if (totalPeChg > totalCeChg * 1.2) bullReasons.push('Aggressive PE writing across 11 strikes');
  else if (totalCeChg > totalPeChg * 1.2) bearReasons.push('Aggressive CE writing across 11 strikes');
  else conflicts.push('CE and PE OI build-up closely balanced');

  if (tech.futuresOIChangePct > 1.5 && spot > tech.vwap) bullReasons.push(`Long build-up in Futures OI (+${tech.futuresOIChangePct.toFixed(1)}%)`);
  else if (tech.futuresOIChangePct > 1.5 && spot < tech.vwap) bearReasons.push(`Short build-up in Futures OI (+${tech.futuresOIChangePct.toFixed(1)}%)`);

  // Conflict rule: If both sides have strong evidence (>=2), force NO TRADE
  if (bullReasons.length >= 2 && bearReasons.length >= 2) {
    return {
      action: 'NO TRADE',
      direction: 'Sideways / Conflicting',
      instrument: `NIFTY ${atmRow.strike} (Await Breakout)`,
      entryPrice: 0,
      target1: 0,
      target2: 0,
      stopLoss: 0,
      trailingSL: 0,
      exitSignal: 'Stay flat. Wait for VWAP & PCR alignment.',
      strength: 38,
      reasons: [],
      conflicts: [...conflicts, 'Conflicting trend vs options OI signals detected'],
      support: tech.support1,
      resistance: tech.resistance1,
      updatedAt,
      mode: 'DEMO',
    };
  }

  if (bullReasons.length >= 4 && bearReasons.length <= 1) {
    const entry = atmRow.ceLTP;
    return {
      action: 'CALL BUY',
      direction: 'Bullish',
      instrument: `NIFTY ${atmRow.strike} CE`,
      entryPrice: Number(entry.toFixed(2)),
      target1: Number((entry * 1.18).toFixed(2)),
      target2: Number((entry * 1.36).toFixed(2)),
      stopLoss: Number((entry * 0.86).toFixed(2)),
      trailingSL: Number((entry * 0.92).toFixed(2)),
      exitSignal: `Exit if Nifty closes below VWAP ${tech.vwap.toFixed(0)} or CE SL triggers`,
      strength: Math.min(92, 58 + bullReasons.length * 6),
      reasons: bullReasons,
      conflicts,
      support: tech.support1,
      resistance: tech.resistance1,
      updatedAt,
      mode: 'DEMO',
    };
  }

  if (bearReasons.length >= 4 && bullReasons.length <= 1) {
    const entry = atmRow.peLTP;
    return {
      action: 'PUT BUY',
      direction: 'Bearish',
      instrument: `NIFTY ${atmRow.strike} PE`,
      entryPrice: Number(entry.toFixed(2)),
      target1: Number((entry * 1.18).toFixed(2)),
      target2: Number((entry * 1.36).toFixed(2)),
      stopLoss: Number((entry * 0.86).toFixed(2)),
      trailingSL: Number((entry * 0.92).toFixed(2)),
      exitSignal: `Exit if Nifty reclaims VWAP ${tech.vwap.toFixed(0)} or PE SL triggers`,
      strength: Math.min(92, 58 + bearReasons.length * 6),
      reasons: bearReasons,
      conflicts,
      support: tech.support1,
      resistance: tech.resistance1,
      updatedAt,
      mode: 'DEMO',
    };
  }

  return {
    action: 'NO TRADE',
    direction: 'Sideways / Conflicting',
    instrument: `NIFTY ${atmRow.strike} (Range-Bound)`,
    entryPrice: 0,
    target1: 0,
    target2: 0,
    stopLoss: 0,
    trailingSL: 0,
    exitSignal: 'No clean risk-reward setup right now.',
    strength: 45,
    reasons: bullReasons.length >= bearReasons.length ? bullReasons : bearReasons,
    conflicts: conflicts.length ? conflicts : ['Insufficient multi-indicator confluence for entry'],
    support: tech.support1,
    resistance: tech.resistance1,
    updatedAt,
    mode: 'DEMO',
  };
}

export const HINDI_ALERT_SCRIPTS = {
  CALL: 'ध्यान दें। निफ्टी एआई प्रो मैक्स कॉल बाय सिग्नल सक्रिय हुआ है। एंट्री और स्टॉप लॉस चेक करें।',
  PUT: 'ध्यान दें। निफ्टी एआई प्रो मैक्स पुट बाय सिग्नल सक्रिय हुआ है। जोखिम प्रबंधन बनाए रखें।',
  NO_TRADE: 'सूचना। अभी कोई स्पष्ट ट्रेड नहीं है। बाज़ार में विपरीत संकेत हैं, प्रतीक्षा करें।',
  ENTRY: 'पेपर ट्रेड एंट्री सफलतापूर्वक दर्ज हो गई है। टारगेट और स्टॉप लॉस मॉनिटर करें।',
  TARGET: 'बधाई हो। आपका टारगेट हिट हो गया है। मुनाफा सुरक्षित करने पर विचार करें।',
  SL: 'अलर्ट। स्टॉप लॉस हिट हुआ है। पूंजी सुरक्षा के लिए ट्रेड से बाहर निकलें।',
  TSL: 'अपडेट। ट्रेलिंग स्टॉप लॉस सक्रिय हो गया है और नए स्तर पर अपडेट किया गया है।',
  EXIT: 'ट्रेड एग्जिट अलर्ट। आपकी पोजीशन बंद कर दी गई है।',
} as const;

export function speakHindiAlert(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function formatINR(value: number, decimals = 2): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${value < 0 ? '-' : ''}₹${formatted}`;
}

export function formatLakhs(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 10000000) return `${(value / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${(value / 100000).toFixed(1)} L`;
  return value.toLocaleString('en-IN');
}
