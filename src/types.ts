export const OFFICIAL_LOGO_URL = '/src/assets/images/nifty_ai_pro_max_logo_1798200290101.jpg';
export const OWNER_QR_SCANNER_URL =
  '/assets/aistudio/Screenshot_2026-12-25-18-10-59-01_944a2809ea1b4cda6ef12d1db9048ed3_5d8165e9.jpg';
export const MEMBERSHIP_FEE_INR = 200;
export const REFERRAL_REWARD_INR = 100;
export const PLATFORM_SHARE_WITH_REF_INR = MEMBERSHIP_FEE_INR - REFERRAL_REWARD_INR;

export type TradingMode = 'DEMO' | 'LIVE';

export type DataFeedStatus = 'DEMO' | 'LIVE' | 'DELAYED' | 'UNAVAILABLE';

export type AppSection =
  | 'dashboard'
  | 'options'
  | 'scanner'
  | 'paper-trading'
  | 'stock-research'
  | 'mutual-funds'
  | 'membership'
  | 'admin'
  | 'settings';

export type SignalAction = 'CALL BUY' | 'PUT BUY' | 'NO TRADE';

export interface MarketMetric {
  id: string;
  symbol: string;
  label: string;
  category: 'india' | 'global' | 'commodity' | 'flow';
  price: number;
  change: number;
  changePercent: number;
  unit?: string;
  note?: string;
  status: DataFeedStatus;
}

export interface IntradayPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  spot: number;
  vwap: number;
  ema9: number;
  volume: number;
}

export interface OptionStrikeRow {
  strike: number;
  isATM: boolean;
  ceOI: number;
  ceOIChange: number;
  ceOIPct: number;
  ceVolume: number;
  ceVolChange: number;
  ceLTP: number;
  cePrevLTP: number;
  peLTP: number;
  pePrevLTP: number;
  peVolume: number;
  peVolChange: number;
  peOI: number;
  peOIChange: number;
  peOIPct: number;
  pcr: number;
  pcrChange: number;
}

export interface TechnicalSnapshot {
  vwap: number;
  ema9: number;
  rsi14: number;
  volumeRatio: number;
  futuresOI: number;
  futuresOIChangePct: number;
  support1: number;
  support2: number;
  resistance1: number;
  resistance2: number;
  advances: number;
  declines: number;
  unchanged: number;
  topSector: string;
  topSectorPct: number;
  weakSector: string;
  weakSectorPct: number;
  fiiNetCr: number;
  diiNetCr: number;
}

export interface TradingSignal {
  action: SignalAction;
  direction: 'Bullish' | 'Bearish' | 'Sideways / Conflicting';
  instrument: string;
  entryPrice: number;
  target1: number;
  target2: number;
  stopLoss: number;
  trailingSL: number;
  exitSignal: string;
  strength: number; // 0-100 algorithmic confluence count
  reasons: string[];
  conflicts: string[];
  support: number;
  resistance: number;
  updatedAt: string;
  mode: TradingMode;
}

export interface Nifty50Stock {
  symbol: string;
  name: string;
  sector: string;
  weight: number; // % in Nifty 50
  price: number;
  changePct: number;
  volumeLakhs: number;
  deliveryPct: number | null;
  futuresOIPct: number | null;
  relativeStrength: number;
  sectorStrength: number;
  contributionPts: number;
}

export interface PaperTrade {
  id: string;
  mode: TradingMode;
  instrument: string;
  optionType: 'CE' | 'PE' | 'FUT' | 'EQ';
  side: 'BUY' | 'SELL';
  strike?: number;
  lots: number;
  lotSize: number;
  entryPrice: number;
  currentPrice: number;
  exitPrice?: number;
  target1: number;
  target2: number;
  stopLoss: number;
  trailingSL: number;
  trailingEnabled: boolean;
  status: 'OPEN' | 'TARGET_HIT' | 'SL_HIT' | 'TRAILING_SL_HIT' | 'EXITED';
  signalSource?: SignalAction;
  pnl: number;
  openedAt: string;
  closedAt?: string;
}

export interface StockResearchProfile {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  marketCapCr: number;
  salesGrowth3Y: number;
  profitGrowth3Y: number;
  debtToEquity: number;
  roe: number;
  roce: number;
  freeCashFlowCr: number;
  peRatio: number;
  pbRatio: number;
  sectorPE: number;
  promoterHolding: number;
  promoterPledge: number;
  fiiHolding: number;
  diiHolding: number;
  riskRanking: 'Low' | 'Moderate' | 'Elevated';
  growthOutlook: string;
  estimatesSummary: string;
  keyRisks: string[];
}

export interface MutualFundProfile {
  id: string;
  name: string;
  category: string;
  fundManager: string;
  nav: number;
  aumCr: number;
  return1Y: number;
  return3Y: number;
  return5Y: number;
  return10Y: number | null;
  expenseRatio: number;
  riskLevel: 'Moderate' | 'Moderately High' | 'High' | 'Very High';
  volatilityPct: number;
  maxDrawdownPct: number;
  rolling3YAvg: number;
  consistencyNote: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'OWNER_ADMIN' | 'MEMBER';
  membershipStatus: 'ACTIVE_LIFETIME' | 'PENDING_PAYMENT' | 'UNPAID';
  blocked: boolean;
  referralCode: string;
  referredBy?: string;
  deviceId: string;
  joinedAt: string;
  lastActiveAt: string;
  pinEnabled: boolean;
  pinCode: string; // Local preview lock only
}

export interface PaymentRecord {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  purpose: string;
  utr: string;
  status: 'VERIFIED' | 'PENDING' | 'REJECTED';
  createdAt: string;
  verifiedAt?: string;
}

export interface ReferralRecord {
  id: string;
  referrerCode: string;
  referrerName: string;
  referredUserName: string;
  referredEmail: string;
  rewardAmount: number;
  status: 'APPROVED' | 'PENDING' | 'WITHDRAWN' | 'FLAGGED_SELF';
  withdrawalStatus: 'PAID' | 'PENDING' | 'NOT_REQUESTED';
  createdAt: string;
}

export type BrokerProviderId = 'SHOONYA' | 'GROWW';

export interface BrokerApiStatus {
  id: BrokerProviderId;
  provider: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'PENDING_CONFIG';
  credentialsConfigured: boolean;
  lastChecked: string;
  websocketStatus: 'OPEN' | 'CLOSED';
  executionPolicy: 'MANUAL_GROWW_ONLY';
  requiredEnvVars?: string[];
  message: string;
}

export interface RiskSettings {
  dailyLossLimit: number;
  maxTradesPerDay: number;
  defaultLots: number;
  trailingStopPts: number;
  voiceAlertsEnabled: boolean;
  notificationsEnabled: boolean;
  autoRefreshSec: number;
}

export interface AppVersionRecord {
  version: string;
  label: string;
  stage: 'CURRENT' | 'PLANNED' | 'FUTURE';
  notes: string;
}

export interface VoiceNotificationItem {
  id: string;
  title: string;
  hindiText: string;
  kind: 'CALL' | 'PUT' | 'NO_TRADE' | 'ENTRY' | 'TARGET' | 'SL' | 'TSL' | 'EXIT';
  mode: TradingMode;
  createdAt: string;
}
