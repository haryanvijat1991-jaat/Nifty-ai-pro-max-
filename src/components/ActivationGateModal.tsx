import React, { useState } from 'react';
import { ShieldCheck, QrCode, CheckCircle2, Clock, LogOut, ArrowRight } from 'lucide-react';
import { OfficialLogo } from './OfficialLogo';
import {
  MEMBERSHIP_FEE_INR,
  OWNER_QR_SCANNER_URL,
  PLATFORM_SHARE_WITH_REF_INR,
  REFERRAL_REWARD_INR,
  type PaymentRecord,
  type UserAccount,
} from '../types';

interface ActivationGateModalProps {
  currentUser: UserAccount;
  payments: PaymentRecord[];
  activeRefCode?: string;
  onSubmitPayment: (utr: string, referralCodeUsed?: string) => void;
  onLogout: () => void;
}

export function ActivationGateModal({
  currentUser,
  payments,
  activeRefCode,
  onSubmitPayment,
  onLogout,
}: ActivationGateModalProps) {
  const [utr, setUtr] = useState('');
  const [refCode, setRefCode] = useState(
    currentUser.referredBy || activeRefCode || ''
  );
  const [error, setError] = useState('');

  const myPending = payments.find(
    (p) => p.userId === currentUser.id && p.status === 'PENDING'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanUtr = utr.trim().toUpperCase();
    if (cleanUtr.length < 6) {
      setError('Please enter a valid UPI UTR / Transaction Reference ID (minimum 6 characters).');
      return;
    }
    const cleanRef = refCode.trim().toUpperCase();
    if (cleanRef && cleanRef === currentUser.referralCode) {
      setError('Self-referral is blocked. You cannot enter your own referral code.');
      return;
    }
    onSubmitPayment(cleanUtr, cleanRef || undefined);
    setUtr('');
  };

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl rounded-2xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: PhonePe QR Scanner */}
        <div className="lg:col-span-5 bg-[#081226] p-6 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#1B2D4E] text-center">
          <div className="flex items-center gap-3 mb-4">
            <OfficialLogo size="sm" />
            <div className="text-left">
              <p className="font-display text-sm font-bold text-white">Nifty AI Pro Max</p>
              <p className="text-[11px] text-slate-400">Official Activation Scanner</p>
            </div>
          </div>

          <div className="bg-white p-3 rounded-2xl shadow-lg w-full max-w-[260px]">
            <img
              src={OWNER_QR_SCANNER_URL}
              alt="Official PhonePe UPI QR Payment Scanner"
              className="w-full h-auto rounded-lg object-contain"
              draggable={false}
            />
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
            <QrCode className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Scan with PhonePe, GPay, Paytm or any UPI app</span>
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-white tabular-nums">
            Pay ₹{MEMBERSHIP_FEE_INR}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            One-Time Lifetime Activation Fee
          </p>
        </div>

        {/* Right: Payment Split & UTR Submission */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-medium text-amber-400">
                Activation Required Before Access
              </span>
              <h1 className="font-display text-2xl font-bold text-white mt-1">
                Complete ₹{MEMBERSHIP_FEE_INR} Payment to Activate
              </h1>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Welcome, <strong className="text-slate-200">{currentUser.name}</strong>. Scan the official QR scanner on the left, pay ₹{MEMBERSHIP_FEE_INR}, and submit your UPI reference ID to unlock Nifty AI Pro Max.
              </p>
            </div>

            {/* Automatic ₹200 Split Breakdown */}
            <div className="rounded-xl border border-[#1B2D4E] bg-[#081226] p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-white font-semibold">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Automatic ₹{MEMBERSHIP_FEE_INR} Referral Split Breakdown</span>
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums pt-1">
                <div className="p-2.5 rounded-lg bg-[#0B162C] border border-[#1B2D4E]">
                  <span className="font-sans text-[11px] text-slate-400 block">You Pay</span>
                  <span className="text-sm font-bold text-white">₹{MEMBERSHIP_FEE_INR}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <span className="font-sans text-[11px] text-emerald-300 block">Referrer Gets</span>
                  <span className="text-sm font-bold text-emerald-400">₹{REFERRAL_REWARD_INR}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0B162C] border border-[#1B2D4E]">
                  <span className="font-sans text-[11px] text-slate-400 block">Platform Share</span>
                  <span className="text-sm font-bold text-slate-200">₹{PLATFORM_SHARE_WITH_REF_INR}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                When your ₹{MEMBERSHIP_FEE_INR} payment is verified, ₹{REFERRAL_REWARD_INR} is automatically credited to the person who shared this link with you.
              </p>
            </div>

            {myPending ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                  <Clock className="h-4 w-4" />
                  <span>Payment Verification Pending</span>
                </div>
                <p className="text-xs text-slate-200">
                  Submitted UTR: <span className="font-mono font-bold text-white">{myPending.utr}</span> · Amount: ₹{myPending.amount}
                </p>
                <p className="text-xs text-slate-400">
                  Admin verification will unlock your Lifetime Access and automatically credit ₹{REFERRAL_REWARD_INR} to the referrer if a valid referral code was used.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Referral Code (Optional · Who shared this app with you?)
                  </label>
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="NIFTY-OWN1"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm font-mono text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    UPI UTR / Transaction Reference ID *
                  </label>
                  <input
                    type="text"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="Enter 12-digit UTR after paying ₹200"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-sm font-mono text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-400">{error}</p>
                )}

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>I Have Paid ₹{MEMBERSHIP_FEE_INR} — Activate Account</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          <div className="pt-4 border-t border-[#1B2D4E] flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <span>Note: Real automated bank-to-bank split payouts require a gateway payout API (e.g. Razorpay Route) after live UPI verification.</span>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 text-slate-300 hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Switch Account / Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
