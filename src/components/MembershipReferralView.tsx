import React, { useState } from 'react';
import { Copy, Check, ShieldCheck, AlertCircle, QrCode, Share2 } from 'lucide-react';
import {
  MEMBERSHIP_FEE_INR,
  OWNER_QR_SCANNER_URL,
  PLATFORM_SHARE_WITH_REF_INR,
  REFERRAL_REWARD_INR,
  type PaymentRecord,
  type ReferralRecord,
  type UserAccount,
} from '../types';
import { formatINR } from '../utils/optionsEngine';

interface MembershipReferralViewProps {
  currentUser: UserAccount;
  payments: PaymentRecord[];
  referrals: ReferralRecord[];
  onSubmitPayment: (utr: string) => void;
  onSimulateReferral: (email: string, code: string) => { ok: boolean; message: string };
}

export function MembershipReferralView({
  currentUser,
  payments,
  referrals,
  onSubmitPayment,
  onSimulateReferral,
}: MembershipReferralViewProps) {
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [refEmail, setRefEmail] = useState('');
  const [refCodeInput, setRefCodeInput] = useState(currentUser.referralCode);
  const [refFeedback, setRefFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const userPayments = payments.filter((p) => p.userId === currentUser.id);
  const myReferrals = referrals.filter((r) => r.referrerCode === currentUser.referralCode);
  const approvedTotal = myReferrals
    .filter((r) => r.status === 'APPROVED' || r.status === 'WITHDRAWN')
    .reduce((s, r) => s + r.rewardAmount, 0);
  const pendingTotal = myReferrals
    .filter((r) => r.status === 'PENDING')
    .reduce((s, r) => s + r.rewardAmount, 0);

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://niftyaipromax.app'}/?ref=${currentUser.referralCode}`;

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    const text = `Join Nifty AI Pro Max! Open link, pay ₹${MEMBERSHIP_FEE_INR} via PhonePe QR to activate. Referral code: ${currentUser.referralCode}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Nifty AI Pro Max', text, url: shareUrl });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy();
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (utr.trim().length < 6) return;
    onSubmitPayment(utr.trim().toUpperCase());
    setUtr('');
  };

  const handleRefTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refEmail.trim()) return;
    const res = onSimulateReferral(refEmail.trim().toLowerCase(), refCodeInput.trim().toUpperCase());
    setRefFeedback(res);
    if (res.ok) setRefEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Membership QR Scanner & Referral Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                ₹{MEMBERSHIP_FEE_INR} Lifetime Activation &amp; Payment Scanner
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Required before activation · Device Authorized: {currentUser.deviceId}
              </p>
            </div>
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                currentUser.membershipStatus === 'ACTIVE_LIFETIME'
                  ? 'text-emerald-400'
                  : currentUser.membershipStatus === 'PENDING_PAYMENT'
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}
            >
              {currentUser.membershipStatus.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Owner's Official PhonePe QR Scanner */}
          <div className="rounded-xl bg-[#081226] border border-[#1B2D4E] p-4 flex flex-col sm:flex-row items-center gap-5">
            <div className="bg-white p-2.5 rounded-xl shrink-0 w-40">
              <img
                src={OWNER_QR_SCANNER_URL}
                alt="Official PhonePe UPI QR Payment Scanner"
                className="w-full h-auto rounded-md object-contain"
                draggable={false}
              />
            </div>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-white font-semibold">
                <QrCode className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Official PhonePe UPI QR Scanner</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Whenever someone opens your shared link, they must scan this QR and pay <strong className="text-white">₹{MEMBERSHIP_FEE_INR}</strong> before activating the app.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono tabular-nums">
                <div className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <span className="font-sans text-[10px] text-emerald-300 block">Referrer Split</span>
                  <span className="font-bold text-emerald-400">₹{REFERRAL_REWARD_INR} Auto</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-[#0B162C] border border-[#1B2D4E]">
                  <span className="font-sans text-[10px] text-slate-400 block">Platform Share</span>
                  <span className="font-bold text-white">₹{PLATFORM_SHARE_WITH_REF_INR} Net</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#081226] border border-[#1B2D4E] space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2 text-white font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Included Forever for ₹{MEMBERSHIP_FEE_INR}</span>
            </div>
            <ul className="space-y-1 text-slate-300 list-disc list-inside">
              <li>Separate Demo Mode &amp; Authorized Live Mode (Shoonya + Groww API)</li>
              <li>11-Strike Nifty Options AI Analyzer, Total PCR &amp; Groww-style Chart</li>
              <li>Full 50-Stock Nifty Scanner, Research Suite &amp; Hindi Voice Alerts</li>
              <li>Automatic ₹{REFERRAL_REWARD_INR} reward credit on every verified referral</li>
            </ul>
          </div>

          {currentUser.membershipStatus !== 'ACTIVE_LIFETIME' && (
            <form onSubmit={handlePaySubmit} className="space-y-3 pt-2 border-t border-[#1B2D4E]">
              <p className="text-xs text-slate-300">
                Submit ₹{MEMBERSHIP_FEE_INR} UPI Reference / UTR for Verification:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Enter UPI UTR (e.g. UPI435899123456)"
                  className="flex-1 px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap"
                >
                  Submit ₹{MEMBERSHIP_FEE_INR} Proof
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Referral Card */}
        <div className="lg:col-span-6 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Automatic Referral Split · ₹{REFERRAL_REWARD_INR} Out of ₹{MEMBERSHIP_FEE_INR}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Share your link. When a new user registers and completes their ₹{MEMBERSHIP_FEE_INR} payment verification, ₹{REFERRAL_REWARD_INR} is automatically credited to you.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Auto-Credited</span>
              <p className="font-mono text-base font-bold text-emerald-400 mt-1 tabular-nums">
                {formatINR(approvedTotal, 0)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Pending</span>
              <p className="font-mono text-base font-bold text-amber-400 mt-1 tabular-nums">
                {formatINR(pendingTotal, 0)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#081226] border border-[#1B2D4E]">
              <span className="text-slate-400">Total Referrals</span>
              <p className="font-mono text-base font-bold text-white mt-1 tabular-nums">
                {myReferrals.length}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] text-slate-400">Your Unique Referral Link (Triggers ₹{MEMBERSHIP_FEE_INR} Activation Gate)</label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white truncate">
                {shareUrl}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 bg-[#081226] border border-[#1B2D4E] rounded-lg px-3.5 py-2.5 leading-relaxed">
            Payout note: In-app referral balance updates automatically on ₹{MEMBERSHIP_FEE_INR} payment verification. Direct bank-to-bank instant ₹{REFERRAL_REWARD_INR} transfers require connecting a live split-payout gateway API (such as Razorpay Route or Cashfree Payouts) on the backend server.
          </p>

          {/* Fraud Protection Check Form */}
          <form onSubmit={handleRefTest} className="pt-3 border-t border-[#1B2D4E] space-y-2.5">
            <p className="text-xs text-slate-300 font-medium">
              Test Referral &amp; Self-Referral Fraud Protection
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="email"
                value={refEmail}
                onChange={(e) => setRefEmail(e.target.value)}
                placeholder="friend@example.in"
                className="sm:col-span-5 px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs text-white"
              />
              <input
                type="text"
                value={refCodeInput}
                onChange={(e) => setRefCodeInput(e.target.value.toUpperCase())}
                className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#060D1A] border border-[#1B2D4E] text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#101E38] hover:bg-[#172A4D] border border-[#1B2D4E] text-xs font-medium text-white whitespace-nowrap"
              >
                Check &amp; Log
              </button>
            </div>
            {refFeedback && (
              <div
                className={`flex items-center gap-2 text-xs ${
                  refFeedback.ok ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{refFeedback.message}</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Payment & Referral History Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1B2D4E]">
            <h3 className="font-display text-sm font-semibold text-white">Your Payment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums min-w-[440px]">
              <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                <tr>
                  <th className="py-2.5 px-4 text-left font-sans">Date</th>
                  <th className="py-2.5 px-3 text-left">UTR</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-right font-sans">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152442]">
                {userPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center font-sans text-slate-400">
                      No payment transactions recorded for this profile.
                    </td>
                  </tr>
                ) : (
                  userPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-4 text-left font-sans text-slate-300">{p.createdAt}</td>
                      <td className="py-2.5 px-3 text-left text-white">{p.utr}</td>
                      <td className="py-2.5 px-3 text-right text-white">₹{p.amount}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-sans font-medium ${
                          p.status === 'VERIFIED'
                            ? 'text-emerald-400'
                            : p.status === 'PENDING'
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {p.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1B2D4E]">
            <h3 className="font-display text-sm font-semibold text-white">Your Referral History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums min-w-[440px]">
              <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                <tr>
                  <th className="py-2.5 px-4 text-left font-sans">User</th>
                  <th className="py-2.5 px-3 text-right">Reward</th>
                  <th className="py-2.5 px-3 text-left font-sans">Status</th>
                  <th className="py-2.5 px-4 text-right font-sans">Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152442]">
                {myReferrals.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center font-sans text-slate-400">
                      Share your referral link to earn ₹{REFERRAL_REWARD_INR} per verified ₹{MEMBERSHIP_FEE_INR} activation.
                    </td>
                  </tr>
                ) : (
                  myReferrals.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-4 text-left font-sans text-white">
                        {r.referredUserName}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-400">₹{r.rewardAmount}</td>
                      <td className="py-2.5 px-3 text-left font-sans text-slate-300">{r.status}</td>
                      <td className="py-2.5 px-4 text-right font-sans text-slate-400">
                        {r.withdrawalStatus}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
