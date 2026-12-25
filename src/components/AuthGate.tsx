import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { OfficialLogo } from './OfficialLogo';
import type { UserAccount } from '../types';

interface AuthGateProps {
  users: UserAccount[];
  initialRefCode?: string;
  onLogin: (user: UserAccount) => void;
  onRegister: (payload: {
    name: string;
    email: string;
    phone: string;
    referralCode?: string;
  }) => { ok: boolean; error?: string; user?: UserAccount };
}

export function AuthGate({ users, initialRefCode, onLogin, onRegister }: AuthGateProps) {
  const [tab, setTab] = useState<'login' | 'register'>(initialRefCode ? 'register' : 'login');
  const [email, setEmail] = useState(initialRefCode ? '' : 'owner@niftyaipromax.app');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [referralInput, setReferralInput] = useState(initialRefCode ?? '');
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError('Account not found. Try owner@niftyaipromax.app or register a new profile.');
      return;
    }
    if (found.blocked) {
      setError('This account is blocked by Admin. Contact support to restore access.');
      return;
    }
    onLogin(found);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete name, email, and mobile number.');
      return;
    }
    const res = onRegister({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      referralCode: referralInput.trim().toUpperCase() || undefined,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not complete registration.');
      return;
    }
    if (res.user) {
      onLogin(res.user);
    }
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl border border-[#1B2D4E] bg-[#0B162C]">
        {/* Left brand panel */}
        <div className="lg:col-span-5 p-8 flex flex-col justify-between bg-[#081226] border-b lg:border-b-0 lg:border-r border-[#1B2D4E]">
          <div>
            <div className="flex items-center gap-4 mb-8">
              <OfficialLogo size="lg" />
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-white">
                  Nifty AI Pro Max
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Options Analyzer · Paper Trading · Research
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
              <p className="text-slate-200 font-medium">
                Dedicated Indian index analysis built for personal discipline first, ready for paid public scale.
              </p>
              <div className="space-y-3 pt-2 border-t border-[#1B2D4E]">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-300">
                    Strict separation between Demo simulation and Authorized Live Broker API data.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Lock className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-300">
                    Shoonya API keys stay strictly on the server backend. Groww manual execution only.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#1B2D4E] text-xs text-slate-400 space-y-1">
            <p className="text-slate-300 font-medium">Activation &amp; Referral Split</p>
            <p>₹200 One-Time Activation · ₹100 automatically goes to referrer</p>
            <p className="text-[11px] text-slate-500 pt-1">
              Scan PhonePe QR scanner immediately after signup to unlock full access.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-8 flex flex-col justify-center">
          <div className="flex items-center gap-1 p-1 bg-[#060D1A] rounded-lg border border-[#1B2D4E] w-fit mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'login'
                  ? 'bg-[#172A4D] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'register'
                  ? 'bg-[#172A4D] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              New Registration
            </button>
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  placeholder="you@domain.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Open Trading Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="pt-4 border-t border-[#1B2D4E] space-y-2">
                <p className="text-xs text-slate-400">Quick access local profiles:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEmail('owner@niftyaipromax.app')}
                    className="px-3 py-1.5 rounded-md bg-[#060D1A] border border-[#1B2D4E] hover:border-blue-500/60 text-xs text-slate-200 whitespace-nowrap"
                  >
                    Owner Admin (Active)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmail('rohan.traders@example.in')}
                    className="px-3 py-1.5 rounded-md bg-[#060D1A] border border-[#1B2D4E] hover:border-blue-500/60 text-xs text-slate-200 whitespace-nowrap"
                  >
                    Paid Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmail('priya.options@example.in')}
                    className="px-3 py-1.5 rounded-md bg-[#060D1A] border border-[#1B2D4E] hover:border-blue-500/60 text-xs text-slate-200 whitespace-nowrap"
                  >
                    Priya (Verified ₹200)
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    placeholder="Rajesh Kumar"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    placeholder="+91 98XXXXXXXX"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  placeholder="rajesh@example.in"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Referral Code (Optional · ₹100 Reward for Referrer)
                </label>
                <input
                  type="text"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm font-mono text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  placeholder="NIFTY-OWN1"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Continue to ₹200 QR Payment</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-xs text-slate-400">
                New accounts must complete the ₹200 PhonePe QR payment before activation. When verified, ₹100 goes automatically to the referrer.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

interface PinLockOverlayProps {
  expectedPin: string;
  userName: string;
  onUnlock: () => void;
  onLogout: () => void;
}

export function PinLockOverlay({ expectedPin, userName, onUnlock, onLogout }: PinLockOverlayProps) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === expectedPin) {
      setErr('');
      setPin('');
      onUnlock();
    } else {
      setErr('Incorrect 4-digit PIN.');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060D1A]/95 backdrop-blur-sm flex items-center justify-center px-4">
      <form
        onSubmit={handleCheck}
        className="w-full max-w-sm rounded-2xl border border-[#1B2D4E] bg-[#0B162C] p-8 text-center"
      >
        <div className="flex justify-center mb-4">
          <OfficialLogo size="lg" />
        </div>
        <div className="flex items-center justify-center gap-1.5 text-slate-300 text-xs mb-1">
          <KeyRound className="h-3.5 w-3.5 text-blue-400" />
          <span>PIN Lock Active</span>
        </div>
        <h2 className="font-display text-xl font-bold text-white mb-1">{userName}</h2>
        <p className="text-xs text-slate-400 mb-6">Enter your 4-digit app PIN to unlock.</p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          className="w-full text-center tracking-[0.6em] font-mono text-2xl py-3 px-4 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-white focus:border-blue-500 focus:outline-none mb-3"
          placeholder="••••"
          autoFocus
        />

        {err && <p className="text-xs text-red-400 mb-3">{err}</p>}

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors mb-3"
        >
          Unlock Workspace
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="text-xs text-slate-400 hover:text-slate-200 underline-offset-4 hover:underline"
        >
          Switch Account / Secure Logout
        </button>
      </form>
    </div>
  );
}
