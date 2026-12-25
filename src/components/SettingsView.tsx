import { useState } from 'react';
import { RefreshCw, ShieldCheck, CheckSquare, Square, Lock, Download } from 'lucide-react';
import { OfficialLogo } from './OfficialLogo';
import type { BrokerApiStatus, BrokerProviderId, RiskSettings, UserAccount } from '../types';

interface SettingsViewProps {
  currentUser: UserAccount;
  selectedBroker: BrokerProviderId;
  brokerStatus: BrokerApiStatus;
  riskSettings: RiskSettings;
  onSelectBroker: (provider: BrokerProviderId) => void;
  onUpdateRisk: (next: RiskSettings) => void;
  onUpdatePin: (enabled: boolean, pin: string) => void;
  onCheckBrokerApi: (provider?: BrokerProviderId) => void;
  onLockNow: () => void;
  checkingBroker: boolean;
}

const RELEASE_CHECKLIST = [
  { id: 'logo', done: true, label: 'Official Bull Logo applied (Splash, Login, Sidebar, Header, Icon Preview)' },
  { id: 'modes', done: true, label: 'Strict DEMO & LIVE Mode separation with isolated trade ledgers' },
  { id: 'brokers', done: false, label: 'Authorized Shoonya or Groww API credentials configured on backend server' },
  { id: 'groww', done: true, label: 'Manual Groww execution policy enforced (no auto-order execution)' },
  { id: 'sebi', done: false, label: 'Exchange data licensing, SEBI compliance & regulatory review completed' },
  { id: 'play', done: false, label: 'Native Android APK packaging, Privacy Policy, Data Safety & Play Store screenshots' },
];

export function SettingsView({
  currentUser,
  selectedBroker,
  brokerStatus,
  riskSettings,
  onSelectBroker,
  onUpdateRisk,
  onUpdatePin,
  onCheckBrokerApi,
  onLockNow,
  checkingBroker,
}: SettingsViewProps) {
  const [pinInput, setPinInput] = useState(currentUser.pinCode || '1234');
  const [savedNote, setSavedNote] = useState('');

  const flashSaved = (msg: string) => {
    setSavedNote(msg);
    setTimeout(() => setSavedNote(''), 2200);
  };

  const envVarsList =
    selectedBroker === 'GROWW'
      ? 'GROWW_API_KEY, GROWW_ACCESS_TOKEN'
      : 'SHOONYA_USER_ID, SHOONYA_VENDOR_CODE, SHOONYA_API_KEY, SHOONYA_IMEI';

  return (
    <div className="space-y-6">
      {savedNote && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          {savedNote}
        </div>
      )}

      {/* Dual Broker API Settings: Shoonya + Groww */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Broker API Integration · Shoonya &amp; Groww
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select your authorized Live Data provider. API keys stay strictly on the backend server — never stored in client code or APK.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCheckBrokerApi(selectedBroker)}
            disabled={checkingBroker}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingBroker ? 'animate-spin' : ''}`} />
            <span>Check Server Status</span>
          </button>
        </div>

        {/* Provider Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onSelectBroker('SHOONYA')}
            className={`text-left p-4 rounded-xl border transition-colors ${
              selectedBroker === 'SHOONYA'
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-[#1B2D4E] bg-[#081226] hover:border-[#2A4370]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-white">Shoonya (Finvasia) API</span>
              <span className="text-[11px] font-medium text-blue-300">
                {selectedBroker === 'SHOONYA' ? 'Selected' : 'Select'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Primary priority for zero-cost WebSocket live Nifty spot, futures, and 11-strike options chain.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectBroker('GROWW')}
            className={`text-left p-4 rounded-xl border transition-colors ${
              selectedBroker === 'GROWW'
                ? 'border-[#00D09C] bg-[#00D09C]/10'
                : 'border-[#1B2D4E] bg-[#081226] hover:border-[#2A4370]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-white">Groww Trading API</span>
              <span className="text-[11px] font-medium text-[#00D09C]">
                {selectedBroker === 'GROWW' ? 'Selected' : 'Select'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Alternative authorized Groww API integration for live quotes &amp; manual execution alignment.
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-[#081226] border border-[#1B2D4E]">
            <span className="text-slate-400">Active Provider Status</span>
            <p
              className={`font-mono text-sm font-bold mt-1 ${
                brokerStatus.status === 'CONNECTED' ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {brokerStatus.provider} · {brokerStatus.status}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#081226] border border-[#1B2D4E]">
            <span className="text-slate-400">WebSocket Stream</span>
            <p className="font-mono text-sm font-bold text-slate-200 mt-1">
              {brokerStatus.websocketStatus}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#081226] border border-[#1B2D4E]">
            <span className="text-slate-400">Order Execution</span>
            <p className="font-mono text-sm font-bold text-amber-400 mt-1">
              Manual Groww Only
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#081226] border border-[#1B2D4E] text-xs text-slate-300 leading-relaxed space-y-2">
          <p>{brokerStatus.message}</p>
          <p className="text-slate-400">
            Required server env vars for {selectedBroker === 'GROWW' ? 'Groww API' : 'Shoonya API'}:{' '}
            <code className="font-mono text-slate-200">{envVarsList}</code>
          </p>
        </div>
      </div>

      {/* Security & Risk Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-white">
              Security &amp; 4-Digit PIN Lock
            </h3>
            <Lock className="h-4 w-4 text-blue-400" />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[#1B2D4E]">
              <span className="text-slate-400">Account Holder</span>
              <span className="text-white font-medium">{currentUser.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#1B2D4E]">
              <span className="text-slate-400">Authorized Device ID</span>
              <span className="font-mono text-slate-200">{currentUser.deviceId}</span>
            </div>

            <div className="pt-2 space-y-2">
              <label className="block text-slate-300">App 4-Digit PIN</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-32 px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] font-mono text-center tracking-widest text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput.length === 4) {
                      onUpdatePin(!currentUser.pinEnabled, pinInput);
                      flashSaved(
                        !currentUser.pinEnabled ? '4-Digit PIN Lock enabled.' : 'PIN Lock disabled.'
                      );
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    currentUser.pinEnabled
                      ? 'bg-red-600/20 text-red-300 border border-red-500/40'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {currentUser.pinEnabled ? 'Disable PIN Lock' : 'Enable PIN Lock'}
                </button>
                {currentUser.pinEnabled && (
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="px-3 py-2 rounded-lg bg-[#101E38] border border-[#1B2D4E] text-white text-xs whitespace-nowrap"
                  >
                    Lock Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-white">
            Risk &amp; Alert Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Daily Loss Limit (₹)</label>
              <input
                type="number"
                min={500}
                step={500}
                value={riskSettings.dailyLossLimit}
                onChange={(e) =>
                  onUpdateRisk({
                    ...riskSettings,
                    dailyLossLimit: Math.max(500, Number(e.target.value) || 500),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Default Paper Lots</label>
              <input
                type="number"
                min={1}
                max={20}
                value={riskSettings.defaultLots}
                onChange={(e) =>
                  onUpdateRisk({
                    ...riskSettings,
                    defaultLots: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] font-mono text-white"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 text-xs text-slate-300">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={riskSettings.voiceAlertsEnabled}
                onChange={(e) =>
                  onUpdateRisk({ ...riskSettings, voiceAlertsEnabled: e.target.checked })
                }
                className="accent-emerald-500"
              />
              <span>Enable Hindi Voice Alerts on signals and trade events</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={riskSettings.notificationsEnabled}
                onChange={(e) =>
                  onUpdateRisk({ ...riskSettings, notificationsEnabled: e.target.checked })
                }
                className="accent-emerald-500"
              />
              <span>Show in-app alert banner notifications</span>
            </label>
          </div>
        </div>
      </div>

      {/* Play Store & Native Android APK Readiness Card */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1B2D4E]">
          <div className="flex items-center gap-4">
            <OfficialLogo size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold text-white">
                  Official Bull Logo &amp; Android Play Store Readiness
                </h3>
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Includes <code className="font-mono text-slate-200">capacitor.config.ts</code>, Bull Logo app icons, and <code className="font-mono text-slate-200">ANDROID_SETUP_GUIDE.md</code> to build your signed native Android APK / Play Store bundle.
              </p>
            </div>
          </div>

          <a
            href="/nifty-ai-pro-max-source.zip"
            download="nifty-ai-pro-max-source.zip"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Download Source ZIP</span>
          </a>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {RELEASE_CHECKLIST.map((item) => (
            <div key={item.id} className="flex items-start gap-2.5 p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              {item.done ? (
                <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Square className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
              )}
              <span className={item.done ? 'text-slate-200' : 'text-slate-400'}>{item.label}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-slate-400 leading-relaxed">
          Regulatory &amp; Risk Disclosure: Trading signals do not guarantee profit. Test thoroughly in Demo Paper Trading first. Before any public paid launch, comply with applicable broker API policies, exchange market data licensing, SEBI guidelines, and privacy requirements.
        </p>
      </div>
    </div>
  );
}
