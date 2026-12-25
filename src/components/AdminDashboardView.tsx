import type {
  AppVersionRecord,
  BrokerApiStatus,
  PaymentRecord,
  ReferralRecord,
  UserAccount,
} from '../types';
import { formatINR } from '../utils/optionsEngine';

interface AdminDashboardViewProps {
  users: UserAccount[];
  payments: PaymentRecord[];
  referrals: ReferralRecord[];
  versions: AppVersionRecord[];
  brokerStatus: BrokerApiStatus;
  onToggleBlockUser: (userId: string) => void;
  onVerifyPayment: (paymentId: string, approve: boolean) => void;
  onApproveReferral: (referralId: string) => void;
}

export function AdminDashboardView({
  users,
  payments,
  referrals,
  versions,
  brokerStatus,
  onToggleBlockUser,
  onVerifyPayment,
  onApproveReferral,
}: AdminDashboardViewProps) {
  const totalUsers = users.length;
  const activeNow = users.filter((u) => !u.blocked).length;
  const paidMembers = users.filter((u) => u.membershipStatus === 'ACTIVE_LIFETIME').length;
  const pendingPayments = payments.filter((p) => p.status === 'PENDING');
  const totalRevenue = payments
    .filter((p) => p.status === 'VERIFIED')
    .reduce((s, p) => s + p.amount, 0);
  const totalRefRewards = referrals
    .filter((r) => r.status === 'APPROVED' || r.status === 'WITHDRAWN')
    .reduce((s, r) => s + r.rewardAmount, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Owner Admin Dashboard</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            User management, ₹200 activation verification (₹100 auto-referrer split), app versions &amp; API health
          </p>
        </div>
        <span
          className={`text-xs font-mono font-semibold ${
            brokerStatus.status === 'CONNECTED' ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {brokerStatus.provider}: {brokerStatus.status}
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-slate-400">Total Registered Users</span>
          <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">{totalUsers}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Active: {activeNow} · DAU: {Math.max(1, activeNow - 1)} · MAU: {totalUsers}</p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-slate-400">Total Paid Members</span>
          <p className="font-mono text-2xl font-bold text-emerald-400 mt-1 tabular-nums">{paidMembers}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Pending Payments: {pendingPayments.length}</p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-slate-400">Gross Revenue (₹200 Verified)</span>
          <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">
            {formatINR(totalRevenue, 0)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Net Platform: {formatINR(Math.max(0, totalRevenue - totalRefRewards), 0)}
          </p>
        </div>
        <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-4">
          <span className="text-slate-400">Auto Referral Split (₹100)</span>
          <p className="font-mono text-2xl font-bold text-blue-400 mt-1 tabular-nums">
            {formatINR(totalRefRewards, 0)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">₹100 per verified activation</p>
        </div>
      </div>

      {/* Pending Payments Queue */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1B2D4E] flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-white">
            Payment History &amp; Verification Queue
          </h3>
          <span className="text-xs text-amber-400">{pendingPayments.length} pending</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono tabular-nums min-w-[700px]">
            <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
              <tr>
                <th className="py-2.5 px-4 text-left font-sans">User</th>
                <th className="py-2.5 px-3 text-left">UTR Reference</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-left font-sans">Date</th>
                <th className="py-2.5 px-3 text-left font-sans">Status</th>
                <th className="py-2.5 px-4 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 px-4 text-left font-sans font-medium text-white">{p.userName}</td>
                  <td className="py-2.5 px-3 text-left text-slate-300">{p.utr}</td>
                  <td className="py-2.5 px-3 text-right text-white">₹{p.amount}</td>
                  <td className="py-2.5 px-3 text-left font-sans text-slate-400">{p.createdAt}</td>
                  <td
                    className={`py-2.5 px-3 text-left font-sans font-medium ${
                      p.status === 'VERIFIED'
                        ? 'text-emerald-400'
                        : p.status === 'PENDING'
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}
                  >
                    {p.status}
                  </td>
                  <td className="py-2.5 px-4 text-right font-sans">
                    {p.status === 'PENDING' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onVerifyPayment(p.id, true)}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-medium whitespace-nowrap"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => onVerifyPayment(p.id, false)}
                          className="px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600/40 text-red-300 text-[11px] font-medium whitespace-nowrap"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Management Table */}
      <div className="rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1B2D4E]">
          <h3 className="font-display text-sm font-semibold text-white">
            User Management &amp; Device Authorization
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[780px]">
            <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
              <tr>
                <th className="py-2.5 px-4 text-left">User</th>
                <th className="py-2.5 px-3 text-left">Referral Code</th>
                <th className="py-2.5 px-3 text-left">Device ID</th>
                <th className="py-2.5 px-3 text-left">Membership</th>
                <th className="py-2.5 px-3 text-left">Access</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 px-4">
                    <p className="font-semibold text-white">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">{u.referralCode}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">{u.deviceId}</td>
                  <td className="py-2.5 px-3 text-slate-200">
                    {u.membershipStatus.replace(/_/g, ' ')}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-medium ${
                      u.blocked ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {u.blocked ? 'Blocked' : 'Active'}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {u.role === 'OWNER_ADMIN' ? (
                      <span className="text-slate-500 text-[11px]">Owner Protected</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleBlockUser(u.id)}
                        className={`px-3 py-1 rounded text-[11px] font-medium whitespace-nowrap ${
                          u.blocked
                            ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/35 border border-emerald-500/30'
                            : 'bg-red-600/20 text-red-300 hover:bg-red-600/35 border border-red-500/30'
                        }`}
                      >
                        {u.blocked ? 'Unblock' : 'Block User'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Referral History & App Versions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-[#1B2D4E] bg-[#0B162C] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#1B2D4E]">
            <h3 className="font-display text-sm font-semibold text-white">All Referral Rewards</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[520px]">
              <thead className="bg-[#081226] text-slate-400 border-b border-[#1B2D4E]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Referrer</th>
                  <th className="py-2.5 px-3 text-left">Referred</th>
                  <th className="py-2.5 px-3 text-right">Reward</th>
                  <th className="py-2.5 px-3 text-left">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152442]">
                {referrals.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-4 text-white">{r.referrerName}</td>
                    <td className="py-2.5 px-3 text-slate-300">{r.referredUserName}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-400">
                      ₹{r.rewardAmount}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{r.status}</td>
                    <td className="py-2.5 px-4 text-right">
                      {r.status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={() => onApproveReferral(r.id)}
                          className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium"
                        >
                          Approve
                        </button>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#1B2D4E] bg-[#0B162C] p-5 space-y-4">
          <h3 className="font-display text-sm font-semibold text-white">App Version Roadmap</h3>
          <div className="space-y-3">
            {versions.map((v) => (
              <div
                key={v.version}
                className="p-3.5 rounded-lg bg-[#081226] border border-[#1B2D4E] space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    Version {v.version}: {v.label}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      v.stage === 'CURRENT'
                        ? 'text-emerald-400'
                        : v.stage === 'PLANNED'
                        ? 'text-blue-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {v.stage}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{v.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
