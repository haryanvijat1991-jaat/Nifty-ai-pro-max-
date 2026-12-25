import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  Settings,
  Shield,
  TrendingUp,
  Volume2,
  X,
  Lock,
} from 'lucide-react';
import { OfficialLogo } from './components/OfficialLogo';
import { AuthGate, PinLockOverlay } from './components/AuthGate';
import { ActivationGateModal } from './components/ActivationGateModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { DashboardView } from './components/DashboardView';
import { OptionsAnalyzerView } from './components/OptionsAnalyzerView';
import { ScannerView } from './components/ScannerView';
import { PaperTradingView } from './components/PaperTradingView';
import { MutualFundView, StockResearchView } from './components/ResearchViews';
import { MembershipReferralView } from './components/MembershipReferralView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { SettingsView } from './components/SettingsView';
import { BASE_NIFTY50_STOCKS } from './data/nifty50Data';
import {
  APP_VERSIONS,
  DEFAULT_RISK_SETTINGS,
  INITIAL_DEMO_TRADES,
  INITIAL_PAYMENTS,
  INITIAL_REFERRALS,
  INITIAL_USERS,
} from './data/seedAdminData';
import {
  MEMBERSHIP_FEE_INR,
  REFERRAL_REWARD_INR,
  type AppSection,
  type BrokerApiStatus,
  type BrokerProviderId,
  type PaperTrade,
  type PaymentRecord,
  type ReferralRecord,
  type RiskSettings,
  type TechnicalSnapshot,
  type TradingMode,
  type UserAccount,
} from './types';
import {
  HINDI_ALERT_SCRIPTS,
  evaluateTradingSignal,
  generate11StrikeOptionsChain,
  generateDemoMarketMetrics,
  generateDisconnectedLiveMetrics,
  generateIntradaySeries,
  roundTo50,
  speakHindiAlert,
} from './utils/optionsEngine';

const STORAGE_KEYS = {
  users: 'napm_users_v1',
  payments: 'napm_payments_v1',
  referrals: 'napm_referrals_v1',
  demoTrades: 'napm_demo_trades_v1',
  liveTrades: 'napm_live_trades_v1',
  risk: 'napm_risk_v1',
  sessionUserId: 'napm_session_uid_v1',
  broker: 'napm_broker_provider_v1',
  migratedPay003: 'napm_migrated_pay003_v1',
  migratedFee200: 'napm_migrated_fee200_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_BROKER_STATUS: BrokerApiStatus = {
  id: 'SHOONYA',
  provider: 'Shoonya (Finvasia)',
  status: 'DISCONNECTED',
  credentialsConfigured: false,
  lastChecked: new Date().toISOString(),
  websocketStatus: 'CLOSED',
  executionPolicy: 'MANUAL_GROWW_ONLY',
  requiredEnvVars: ['SHOONYA_USER_ID', 'SHOONYA_VENDOR_CODE', 'SHOONYA_API_KEY', 'SHOONYA_IMEI'],
  message:
    'Authorized Shoonya API credentials are not configured on the backend server. Live Mode stays strictly disconnected and never substitutes Demo data.',
};

const NAV_ITEMS: { id: AppSection; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'options', label: 'Options AI', icon: Activity },
  { id: 'scanner', label: 'Nifty 50 Scanner', icon: BarChart3 },
  { id: 'paper-trading', label: 'Paper Trading', icon: TrendingUp },
  { id: 'stock-research', label: 'Stock Research', icon: BookOpen },
  { id: 'mutual-funds', label: 'Mutual Funds', icon: PieChart },
  { id: 'membership', label: 'Plan & Referrals', icon: CreditCard },
  { id: 'admin', label: 'Admin Console', icon: Shield, adminOnly: true },
  { id: 'settings', label: 'API & Settings', icon: Settings },
];

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => readStorage(STORAGE_KEYS.users, INITIAL_USERS));
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    readStorage(STORAGE_KEYS.payments, INITIAL_PAYMENTS)
  );
  const [referrals, setReferrals] = useState<ReferralRecord[]>(() =>
    readStorage(STORAGE_KEYS.referrals, INITIAL_REFERRALS)
  );
  // Strictly isolated Demo and Live trade arrays
  const [demoTrades, setDemoTrades] = useState<PaperTrade[]>(() =>
    readStorage(STORAGE_KEYS.demoTrades, INITIAL_DEMO_TRADES)
  );
  const [liveTrades, setLiveTrades] = useState<PaperTrade[]>(() =>
    readStorage(STORAGE_KEYS.liveTrades, [])
  );
  const [riskSettings, setRiskSettings] = useState<RiskSettings>(() =>
    readStorage(STORAGE_KEYS.risk, DEFAULT_RISK_SETTINGS)
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    const saved = readStorage<string | null>(STORAGE_KEYS.sessionUserId, 'usr-owner-01');
    return saved;
  });

  const [isPinLocked, setIsPinLocked] = useState(false);
  const [mode, setMode] = useState<TradingMode>('DEMO');
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Market Simulation State (used strictly in DEMO mode only)
  const [demoSpot, setDemoSpot] = useState(24312.4);
  const [liveTickSpot, setLiveTickSpot] = useState(24312.4);
  const [demoChange, setDemoChange] = useState(148.6);
  const [demoBias, setDemoBias] = useState<'BULLISH' | 'BEARISH' | 'NEUTRAL'>('BULLISH');
  const [refreshTick, setRefreshTick] = useState(0);
  const [countdown, setCountdown] = useState(30);

  // Dual Broker Backend Status (Shoonya + Groww)
  const [selectedBroker, setSelectedBroker] = useState<BrokerProviderId>(() =>
    readStorage<BrokerProviderId>(STORAGE_KEYS.broker, 'SHOONYA')
  );
  const [brokerStatus, setBrokerStatus] = useState<BrokerApiStatus>(DEFAULT_BROKER_STATUS);
  const [checkingBroker, setCheckingBroker] = useState(false);

  // Toast / Hindi Alert banner
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);

  // Detect shared referral link ?ref=NIFTY-XXXX
  const [incomingRefCode] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      return ref ? ref.trim().toUpperCase() : '';
    } catch {
      return '';
    }
  });

  // If opened via a shared referral link, require signup / login before entering
  useEffect(() => {
    if (incomingRefCode) {
      setSessionUserId(null);
    }
  }, [incomingRefCode]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId]
  );

  // Persist local state
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  }, [payments]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.referrals, JSON.stringify(referrals));
  }, [referrals]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.demoTrades, JSON.stringify(demoTrades));
  }, [demoTrades]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.liveTrades, JSON.stringify(liveTrades));
  }, [liveTrades]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.risk, JSON.stringify(riskSettings));
  }, [riskSettings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sessionUserId, JSON.stringify(sessionUserId));
  }, [sessionUserId]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.broker, JSON.stringify(selectedBroker));
  }, [selectedBroker]);

  // One-time migration to approve pending payment pay-003 (Priya Verma) even if already cached locally
  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEYS.migratedPay003)) return;
    setPayments((prev) =>
      prev.map((p) =>
        p.id === 'pay-003' && p.status === 'PENDING'
          ? { ...p, status: 'VERIFIED', verifiedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') }
          : p
      )
    );
    setUsers((prev) =>
      prev.map((u) =>
        u.id === 'usr-mem-03' && u.membershipStatus === 'PENDING_PAYMENT'
          ? { ...u, membershipStatus: 'ACTIVE_LIFETIME' }
          : u
      )
    );
    setReferrals((prev) =>
      prev.map((r) =>
        r.id === 'ref-003' && r.status === 'PENDING'
          ? { ...r, status: 'APPROVED', withdrawalStatus: 'PENDING' }
          : r
      )
    );
    localStorage.setItem(STORAGE_KEYS.migratedPay003, 'true');
  }, []);

  // One-time migration to update cached ₹500 seed payments to new ₹200 activation fee
  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEYS.migratedFee200)) return;
    setPayments((prev) =>
      prev.map((p) =>
        p.amount === 500
          ? {
              ...p,
              amount: MEMBERSHIP_FEE_INR,
              purpose: 'One-Time Lifetime Activation (₹100 Referrer / ₹100 Platform)',
            }
          : p
      )
    );
    localStorage.setItem(STORAGE_KEYS.migratedFee200, 'true');
  }, []);

  const showAlert = (title: string, body: string, hindiVoiceText?: string) => {
    if (riskSettings.notificationsEnabled) {
      setToast({ title, body });
    }
    if (riskSettings.voiceAlertsEnabled && hindiVoiceText) {
      speakHindiAlert(hindiVoiceText);
    }
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  // Fetch initial broker status from Express backend
  const fetchBrokerStatus = async (isPost = false, provider: BrokerProviderId = selectedBroker) => {
    setCheckingBroker(true);
    try {
      const url = isPost ? '/api/broker/check' : `/api/broker/status?provider=${provider}`;
      const res = await fetch(url, {
        method: isPost ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: isPost ? JSON.stringify({ providerId: provider }) : undefined,
      });
      const data = (await res.json()) as BrokerApiStatus;
      setBrokerStatus(data);
    } catch {
      setBrokerStatus({
        id: provider,
        provider: provider === 'GROWW' ? 'Groww Trading API' : 'Shoonya (Finvasia)',
        status: 'DISCONNECTED',
        credentialsConfigured: false,
        lastChecked: new Date().toISOString(),
        websocketStatus: 'CLOSED',
        executionPolicy: 'MANUAL_GROWW_ONLY',
        message: 'Could not reach backend server for broker status check.',
      });
    } finally {
      setCheckingBroker(false);
    }
  };

  useEffect(() => {
    void fetchBrokerStatus(false, selectedBroker);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBroker]);

  // Smooth Groww-style micro-tick movement in DEMO Mode only (never runs in Live Mode)
  useEffect(() => {
    if (mode !== 'DEMO') return;
    const microTimer = setInterval(() => {
      setLiveTickSpot((prev) => {
        const drift = demoBias === 'BULLISH' ? 0.55 : demoBias === 'BEARISH' ? -0.55 : 0;
        const step = (Math.random() - 0.5) * 7.5 + drift;
        const clamped = Math.max(demoSpot - 34, Math.min(demoSpot + 34, prev + step));
        return Number(clamped.toFixed(1));
      });
    }, 1800);
    return () => clearInterval(microTimer);
  }, [mode, demoBias, demoSpot]);

  // 30-second countdown auto-refresh for DEMO Options Analyzer
  useEffect(() => {
    if (mode !== 'DEMO') return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setRefreshTick((t) => t + 1);
          setDemoSpot((s) => {
            const delta = (demoBias === 'BULLISH' ? 4 : demoBias === 'BEARISH' ? -4 : 0) + (Math.random() - 0.5) * 18;
            const next = Number((s + delta).toFixed(1));
            setLiveTickSpot(next);
            return next;
          });
          setDemoChange((c) => Number((c + (Math.random() - 0.48) * 12).toFixed(1)));
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, demoBias]);

  // Compute DEMO datasets strictly separated from LIVE
  const demoChain = useMemo(
    () => generate11StrikeOptionsChain(demoSpot, demoBias),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [demoSpot, demoBias, refreshTick]
  );

  const demoTechnicals: TechnicalSnapshot = useMemo(() => {
    const vwap = demoBias === 'BULLISH' ? demoSpot - 44 : demoBias === 'BEARISH' ? demoSpot + 48 : demoSpot + 2;
    const ema9 = demoBias === 'BULLISH' ? demoSpot - 18 : demoBias === 'BEARISH' ? demoSpot + 22 : demoSpot - 3;
    const rsi14 = demoBias === 'BULLISH' ? 63.4 : demoBias === 'BEARISH' ? 37.8 : 50.6;
    const atm = roundTo50(demoSpot);
    return {
      vwap,
      ema9,
      rsi14,
      volumeRatio: 1.42,
      futuresOI: 14280500,
      futuresOIChangePct: demoBias === 'BULLISH' ? 4.8 : demoBias === 'BEARISH' ? 5.2 : 0.4,
      support1: atm - 50,
      support2: atm - 150,
      resistance1: atm + 100,
      resistance2: atm + 200,
      advances: demoBias === 'BULLISH' ? 34 : demoBias === 'BEARISH' ? 14 : 24,
      declines: demoBias === 'BULLISH' ? 14 : demoBias === 'BEARISH' ? 34 : 22,
      unchanged: 2,
      topSector: 'Auto',
      topSectorPct: 1.42,
      weakSector: 'IT',
      weakSectorPct: -0.58,
      fiiNetCr: 1842.6,
      diiNetCr: 1216.4,
    };
  }, [demoSpot, demoBias]);

  const demoIntraday = useMemo(() => generateIntradaySeries(demoSpot), [demoSpot]);

  const metrics = useMemo(
    () => (mode === 'DEMO' ? generateDemoMarketMetrics(demoSpot, demoChange) : generateDisconnectedLiveMetrics()),
    [mode, demoSpot, demoChange]
  );

  const activeSignal = useMemo(
    () => evaluateTradingSignal(demoSpot, demoChain, demoTechnicals, mode),
    [demoSpot, demoChain, demoTechnicals, mode]
  );

  // Update open DEMO paper positions when demo ticks move
  useEffect(() => {
    if (mode !== 'DEMO') return;
    setDemoTrades((prev) =>
      prev.map((trade) => {
        if (trade.status !== 'OPEN') return trade;
        const strikeMatch = demoChain.find((c) => c.strike === trade.strike);
        if (!strikeMatch) return trade;
        const nextLtp = trade.optionType === 'CE' ? strikeMatch.ceLTP : strikeMatch.peLTP;
        const mult = trade.side === 'BUY' ? 1 : -1;
        const pnl = (nextLtp - trade.entryPrice) * trade.lots * trade.lotSize * mult;

        let trailingSL = trade.trailingSL;
        if (trade.trailingEnabled && trade.side === 'BUY' && nextLtp - trade.entryPrice >= riskSettings.trailingStopPts) {
          trailingSL = Math.max(trailingSL, Number((nextLtp - riskSettings.trailingStopPts).toFixed(2)));
        }

        return {
          ...trade,
          currentPrice: nextLtp,
          trailingSL,
          pnl: Number(pnl.toFixed(2)),
        };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoChain, mode]);

  const demoPnl = demoTrades.reduce((s, t) => s + t.pnl, 0);
  const livePnl = liveTrades.reduce((s, t) => s + t.pnl, 0);

  const handlePlacePaperTrade = (payload: {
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
    signalSource: typeof activeSignal.action;
  }) => {
    if (mode === 'LIVE') return;
    const newTrade: PaperTrade = {
      id: `trd-demo-${Date.now()}`,
      mode: 'DEMO',
      instrument: payload.instrument,
      optionType: payload.optionType,
      side: payload.side,
      strike: payload.strike,
      lots: payload.lots,
      lotSize: 75,
      entryPrice: payload.entryPrice,
      currentPrice: payload.entryPrice,
      target1: payload.target1,
      target2: payload.target2,
      stopLoss: payload.stopLoss,
      trailingSL: payload.stopLoss,
      trailingEnabled: payload.trailingEnabled,
      status: 'OPEN',
      signalSource: payload.signalSource,
      pnl: 0,
      openedAt: new Date().toLocaleString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: 'short',
      }),
    };
    setDemoTrades((prev) => [newTrade, ...prev]);
    showAlert('Entry Alert (DEMO)', `Opened ${newTrade.instrument} at ₹${newTrade.entryPrice.toFixed(2)}`, HINDI_ALERT_SCRIPTS.ENTRY);
  };

  const handleExitTrade = (tradeId: string) => {
    setDemoTrades((prev) =>
      prev.map((t) =>
        t.id === tradeId
          ? {
              ...t,
              status: 'EXITED',
              exitPrice: t.currentPrice,
              closedAt: new Date().toLocaleString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: 'short',
              }),
            }
          : t
      )
    );
    showAlert('Exit Alert (DEMO)', 'Paper position closed cleanly.', HINDI_ALERT_SCRIPTS.EXIT);
  };

  const handleTriggerVoice = (kind: keyof typeof HINDI_ALERT_SCRIPTS, label: string) => {
    const script = HINDI_ALERT_SCRIPTS[kind];
    showAlert(`${label} · Hindi Alert`, script, script);
  };

  const handleRegister = (payload: {
    name: string;
    email: string;
    phone: string;
    referralCode?: string;
  }) => {
    if (users.some((u) => u.email.toLowerCase() === payload.email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newCode = `NIFTY-${payload.name.replace(/[^A-Z]/gi, '').slice(0, 3).toUpperCase() || 'USR'}${Math.floor(10 + Math.random() * 89)}`;
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: 'MEMBER',
      membershipStatus: 'UNPAID',
      blocked: false,
      referralCode: newCode,
      referredBy: payload.referralCode,
      deviceId: `DEV-WEB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      joinedAt: new Date().toISOString().slice(0, 10),
      lastActiveAt: 'Today, Online',
      pinEnabled: false,
      pinCode: '1234',
    };
    setUsers((prev) => [...prev, newUser]);

    if (payload.referralCode) {
      const referrer = users.find((u) => u.referralCode === payload.referralCode);
      if (referrer && referrer.email.toLowerCase() !== payload.email) {
        const refRecord: ReferralRecord = {
          id: `ref-${Date.now()}`,
          referrerCode: referrer.referralCode,
          referrerName: referrer.name,
          referredUserName: newUser.name,
          referredEmail: newUser.email,
          rewardAmount: 100,
          status: 'PENDING',
          withdrawalStatus: 'NOT_REQUESTED',
          createdAt: new Date().toISOString().slice(0, 10),
        };
        setReferrals((prev) => [refRecord, ...prev]);
      }
    }

    return { ok: true, user: newUser };
  };

  const handleSubmitPayment = (utr: string, referralCodeUsed?: string) => {
    if (!currentUser) return;
    const effectiveRef = referralCodeUsed?.trim().toUpperCase() || currentUser.referredBy;
    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      amount: MEMBERSHIP_FEE_INR,
      purpose: `One-Time Lifetime Activation (₹${REFERRAL_REWARD_INR} Referrer / ₹${MEMBERSHIP_FEE_INR - REFERRAL_REWARD_INR} Platform)`,
      utr,
      status: 'PENDING',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setPayments((prev) => [record, ...prev]);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              membershipStatus: 'PENDING_PAYMENT',
              referredBy: effectiveRef && effectiveRef !== u.referralCode ? effectiveRef : u.referredBy,
            }
          : u
      )
    );

    // Ensure pending referral record exists if a valid referral code was supplied
    if (effectiveRef && effectiveRef !== currentUser.referralCode) {
      const referrer = users.find((u) => u.referralCode === effectiveRef);
      if (referrer && referrer.email.toLowerCase() !== currentUser.email.toLowerCase()) {
        setReferrals((prev) => {
          const exists = prev.some(
            (r) => r.referredEmail.toLowerCase() === currentUser.email.toLowerCase()
          );
          if (exists) return prev;
          return [
            {
              id: `ref-${Date.now()}`,
              referrerCode: referrer.referralCode,
              referrerName: referrer.name,
              referredUserName: currentUser.name,
              referredEmail: currentUser.email,
              rewardAmount: REFERRAL_REWARD_INR,
              status: 'PENDING',
              withdrawalStatus: 'NOT_REQUESTED',
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev,
          ];
        });
      }
    }

    showAlert(
      '₹200 Payment Submitted',
      `UTR ${utr} queued for verification. ₹${REFERRAL_REWARD_INR} will auto-credit to referrer on approval.`
    );
  };

  const handleSimulateReferral = (email: string, code: string) => {
    if (!currentUser) return { ok: false, message: 'No active user session.' };
    if (email === currentUser.email.toLowerCase()) {
      return {
        ok: false,
        message: `Self-referral blocked: cannot claim ₹${REFERRAL_REWARD_INR} reward for your own email.`,
      };
    }
    const referrer = users.find((u) => u.referralCode === code);
    if (!referrer) {
      return { ok: false, message: `Referral code ${code} not found.` };
    }
    if (referrals.some((r) => r.referredEmail.toLowerCase() === email)) {
      return { ok: false, message: 'Duplicate referral blocked for this email.' };
    }
    const record: ReferralRecord = {
      id: `ref-${Date.now()}`,
      referrerCode: referrer.referralCode,
      referrerName: referrer.name,
      referredUserName: email.split('@')[0],
      referredEmail: email,
      rewardAmount: REFERRAL_REWARD_INR,
      status: 'PENDING',
      withdrawalStatus: 'NOT_REQUESTED',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setReferrals((prev) => [record, ...prev]);
    return {
      ok: true,
      message: `Referral logged for ${referrer.name}. ₹${REFERRAL_REWARD_INR} auto-credits after ₹${MEMBERSHIP_FEE_INR} verification.`,
    };
  };

  const handleVerifyPayment = (paymentId: string, approve: boolean) => {
    const pay = payments.find((p) => p.id === paymentId);
    if (!pay) return;
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: approve ? 'VERIFIED' : 'REJECTED',
              verifiedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : p
      )
    );
    if (approve) {
      setUsers((prev) =>
        prev.map((u) => (u.id === pay.userId ? { ...u, membershipStatus: 'ACTIVE_LIFETIME' } : u))
      );
      const userObj = users.find((u) => u.id === pay.userId);
      let creditedTo = '';
      if (userObj?.referredBy) {
        const referrer = users.find((u) => u.referralCode === userObj.referredBy);
        if (referrer && referrer.email.toLowerCase() !== userObj.email.toLowerCase()) {
          creditedTo = referrer.name;
          setReferrals((prev) => {
            const existingIdx = prev.findIndex(
              (r) => r.referredEmail.toLowerCase() === userObj.email.toLowerCase()
            );
            if (existingIdx >= 0) {
              return prev.map((r, idx) =>
                idx === existingIdx
                  ? { ...r, status: 'APPROVED', withdrawalStatus: 'PENDING' }
                  : r
              );
            }
            return [
              {
                id: `ref-${Date.now()}`,
                referrerCode: referrer.referralCode,
                referrerName: referrer.name,
                referredUserName: userObj.name,
                referredEmail: userObj.email,
                rewardAmount: REFERRAL_REWARD_INR,
                status: 'APPROVED',
                withdrawalStatus: 'PENDING',
                createdAt: new Date().toISOString().slice(0, 10),
              },
              ...prev,
            ];
          });
        }
      }
      showAlert(
        'Payment Verified & Split Applied',
        creditedTo
          ? `${pay.userName} activated (₹${MEMBERSHIP_FEE_INR}). ₹${REFERRAL_REWARD_INR} auto-credited to ${creditedTo}.`
          : `${pay.userName} upgraded to Lifetime Access (₹${MEMBERSHIP_FEE_INR}).`
      );
    }
  };

  const handleToggleBlockUser = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, blocked: !u.blocked } : u)));
  };

  const handleApproveReferral = (referralId: string) => {
    setReferrals((prev) =>
      prev.map((r) =>
        r.id === referralId ? { ...r, status: 'APPROVED', withdrawalStatus: 'PENDING' } : r
      )
    );
  };

  if (!currentUser) {
    return (
      <AuthGate
        users={users}
        initialRefCode={incomingRefCode}
        onLogin={(user) => {
          setSessionUserId(user.id);
          if (user.pinEnabled) setIsPinLocked(true);
        }}
        onRegister={handleRegister}
      />
    );
  }

  // Mandatory ₹200 QR Activation Gate before app access for unpaid / pending accounts
  if (
    currentUser.role !== 'OWNER_ADMIN' &&
    currentUser.membershipStatus !== 'ACTIVE_LIFETIME'
  ) {
    return (
      <ActivationGateModal
        currentUser={currentUser}
        payments={payments}
        activeRefCode={incomingRefCode}
        onSubmitPayment={handleSubmitPayment}
        onLogout={() => setSessionUserId(null)}
      />
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) =>
    item.adminOnly ? currentUser.role === 'OWNER_ADMIN' : true
  );

  const sectionTitle = NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex">
      {/* PIN Lock Gate */}
      {isPinLocked && currentUser.pinEnabled && (
        <PinLockOverlay
          expectedPin={currentUser.pinCode}
          userName={currentUser.name}
          onUnlock={() => setIsPinLocked(false)}
          onLogout={() => {
            setIsPinLocked(false);
            setSessionUserId(null);
          }}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#081226] border-r border-[#1B2D4E] sticky top-0 h-screen">
        <div className="px-5 py-4 border-b border-[#1B2D4E] flex items-center gap-3">
          <OfficialLogo size="sm" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-white truncate">Nifty AI Pro Max</p>
            <p className="text-[11px] text-slate-400 truncate">
              {mode === 'DEMO' ? 'DEMO Workspace' : 'LIVE API Mode'}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#132547] text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#0E1B33]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#1B2D4E] space-y-3">
          <PWAInstallButton />
          <div className="text-xs">
            <p className="font-semibold text-white truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {currentUser.membershipStatus.replace(/_/g, ' ')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {currentUser.pinEnabled && (
              <button
                type="button"
                onClick={() => setIsPinLocked(true)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0B162C] border border-[#1B2D4E] hover:border-blue-500/60 text-[11px] text-slate-300"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSessionUserId(null)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0B162C] border border-[#1B2D4E] hover:border-red-500/50 text-[11px] text-slate-300 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-[#081226] border-r border-[#1B2D4E] flex flex-col h-full">
            <div className="px-5 py-4 border-b border-[#1B2D4E] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <OfficialLogo size="sm" />
                <span className="font-display text-sm font-bold text-white">Nifty AI Pro Max</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium ${
                      active ? 'bg-[#132547] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#1B2D4E]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSessionUserId(null);
                }}
                className="w-full py-2 rounded-lg bg-[#0B162C] border border-[#1B2D4E] text-xs text-red-300"
              >
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header with Explicit One-Click DEMO & LIVE Buttons */}
        <header className="sticky top-0 z-30 bg-[#060D1A]/95 backdrop-blur border-b border-[#1B2D4E] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg bg-[#0B162C] border border-[#1B2D4E] text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden shrink-0">
              <OfficialLogo size="sm" />
            </div>
            <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
              {sectionTitle}
            </h1>
          </div>

          {/* Dedicated One-Click DEMO & LIVE Buttons + Mobile Install */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="lg:hidden">
              <PWAInstallButton compact />
            </div>
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#0B162C] border border-[#1B2D4E] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMode('DEMO');
                  showAlert('Switched to DEMO Mode', 'Showing simulated data & virtual money only.');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'DEMO'
                    ? 'bg-amber-500 text-[#060D1A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                DEMO
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('LIVE');
                  void fetchBrokerStatus(false);
                  showAlert(
                    'Switched to LIVE Mode',
                    `Checking authorized ${brokerStatus.provider} feed. Demo data is hidden.`
                  );
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'LIVE'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                LIVE
              </button>
            </div>
          </div>
        </header>

        {/* Unpaid Membership Notice */}
        {currentUser.membershipStatus !== 'ACTIVE_LIFETIME' && activeSection !== 'membership' && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-200">
            <span>
              Account status: <strong>{currentUser.membershipStatus.replace(/_/g, ' ')}</strong>. Complete the ₹{MEMBERSHIP_FEE_INR} PhonePe QR payment verification to activate full access.
            </span>
            <button
              type="button"
              onClick={() => setActiveSection('membership')}
              className="text-amber-300 font-semibold underline underline-offset-4 whitespace-nowrap shrink-0 text-left sm:text-right"
            >
              Pay ₹{MEMBERSHIP_FEE_INR} via QR
            </button>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1440px] w-full mx-auto pb-20 lg:pb-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              mode={mode}
              metrics={metrics}
              intraday={demoIntraday}
              liveSpot={liveTickSpot}
              chain={demoChain}
              signal={activeSignal}
              technicals={demoTechnicals}
              brokerStatus={brokerStatus}
              demoPnl={demoPnl}
              livePnl={livePnl}
              onNavigate={setActiveSection}
              onSwitchMode={setMode}
              onSpeakSignal={() => {
                const kind =
                  activeSignal.action === 'CALL BUY'
                    ? 'CALL'
                    : activeSignal.action === 'PUT BUY'
                    ? 'PUT'
                    : 'NO_TRADE';
                handleTriggerVoice(kind, activeSignal.action);
              }}
              onOpenPaperTradeFromSignal={() => {
                if (mode === 'DEMO' && activeSignal.action !== 'NO TRADE') {
                  const atm = demoChain.find((r) => r.isATM) ?? demoChain[5];
                  handlePlacePaperTrade({
                    instrument: activeSignal.instrument,
                    optionType: activeSignal.action === 'CALL BUY' ? 'CE' : 'PE',
                    side: 'BUY',
                    strike: atm.strike,
                    lots: riskSettings.defaultLots,
                    entryPrice: activeSignal.entryPrice,
                    target1: activeSignal.target1,
                    target2: activeSignal.target2,
                    stopLoss: activeSignal.stopLoss,
                    trailingEnabled: true,
                    signalSource: activeSignal.action,
                  });
                  setActiveSection('paper-trading');
                }
              }}
            />
          )}

          {activeSection === 'options' && (
            <OptionsAnalyzerView
              mode={mode}
              spot={demoSpot}
              chain={demoChain}
              technicals={demoTechnicals}
              signal={activeSignal}
              countdown={countdown}
              demoBias={demoBias}
              onChangeDemoBias={(b) => {
                setDemoBias(b);
                setRefreshTick((t) => t + 1);
                setCountdown(30);
              }}
              onManualRefresh={() => {
                setRefreshTick((t) => t + 1);
                setCountdown(30);
              }}
              onTriggerVoice={handleTriggerVoice}
            />
          )}

          {activeSection === 'scanner' && (
            <ScannerView mode={mode} stocks={BASE_NIFTY50_STOCKS} />
          )}

          {activeSection === 'paper-trading' && (
            <PaperTradingView
              mode={mode}
              trades={mode === 'DEMO' ? demoTrades : liveTrades}
              chain={demoChain}
              signal={activeSignal}
              riskSettings={riskSettings}
              onPlaceTrade={handlePlacePaperTrade}
              onExitTrade={handleExitTrade}
            />
          )}

          {activeSection === 'stock-research' && <StockResearchView />}

          {activeSection === 'mutual-funds' && <MutualFundView />}

          {activeSection === 'membership' && (
            <MembershipReferralView
              currentUser={currentUser}
              payments={payments}
              referrals={referrals}
              onSubmitPayment={handleSubmitPayment}
              onSimulateReferral={handleSimulateReferral}
            />
          )}

          {activeSection === 'admin' && currentUser.role === 'OWNER_ADMIN' && (
            <AdminDashboardView
              users={users}
              payments={payments}
              referrals={referrals}
              versions={APP_VERSIONS}
              brokerStatus={brokerStatus}
              onToggleBlockUser={handleToggleBlockUser}
              onVerifyPayment={handleVerifyPayment}
              onApproveReferral={handleApproveReferral}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              selectedBroker={selectedBroker}
              brokerStatus={brokerStatus}
              riskSettings={riskSettings}
              onSelectBroker={(provider) => {
                setSelectedBroker(provider);
                showAlert(
                  `Broker Selected: ${provider === 'GROWW' ? 'Groww API' : 'Shoonya API'}`,
                  'Checking server environment credentials...'
                );
              }}
              onUpdateRisk={setRiskSettings}
              onUpdatePin={(enabled, pin) => {
                setUsers((prev) =>
                  prev.map((u) =>
                    u.id === currentUser.id ? { ...u, pinEnabled: enabled, pinCode: pin } : u
                  )
                );
              }}
              onCheckBrokerApi={(provider) => void fetchBrokerStatus(true, provider ?? selectedBroker)}
              onLockNow={() => setIsPinLocked(true)}
              checkingBroker={checkingBroker}
            />
          )}
        </main>
      </div>

      {/* Mobile Compact Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#081226]/95 backdrop-blur border-t border-[#1B2D4E] grid grid-cols-5">
        {(
          [
            ['dashboard', 'Home', LayoutDashboard],
            ['options', 'Options', Activity],
            ['scanner', 'Scanner', BarChart3],
            ['paper-trading', 'Paper', TrendingUp],
            ['settings', 'More', Settings],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              className={`flex flex-col items-center justify-center py-2 text-[10px] font-medium ${
                active ? 'text-blue-400' : 'text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Hindi Voice / Alert Toast */}
      {toast && (
        <div className="fixed bottom-16 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-xl border border-blue-500/40 bg-[#0B162C] p-4 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Volume2 className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-white">{toast.title}</p>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.body}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
