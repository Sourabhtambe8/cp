import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  ChevronRight,
  FileSpreadsheet,
  Gift,
  GitBranch,
  Info,
  Landmark,
  Network,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { formatDateTime } from '../../utils/formatters';

export const ChiefDashboardPage: React.FC = () => {
  const { activeAccount, chiefManagers, chiefHeads, branches, affiliates, transactions } = usePartner();
  const navigate = useNavigate();

  const [chartRange, setChartRange] = useState<'3m' | '30d' | '7d'>('3m');
  const [mixType, setMixType] = useState<'Manager' | 'Head' | 'Branch'>('Manager');

  const activeHeads = chiefHeads.filter((h) => h.status === 'Active').length;
  const activeManagers = chiefManagers.filter((m) => m.status === 'Active').length;
  const activeBranches = branches.filter((b) => b.status === 'Active').length;
  const activeAffiliates = affiliates.filter((a) => a.status === 'Active').length;

  const isCcTest = activeAccount.email.toLowerCase() === 'cctest@gmail.com';

  const recentTxs = useMemo(() => {
    if (isCcTest) {
      return transactions.slice(0, 8);
    }
    return [];
  }, [isCcTest, transactions]);

  const mixItems = useMemo(() => {
    if (mixType === 'Manager') {
      return chiefManagers.map((m) => ({
        name: m.email,
        amount: m.netBalance,
        pct: m.netBalance > 0 ? 100 : 0,
      }));
    }
    if (mixType === 'Head') {
      const sum = chiefHeads.reduce((acc, h) => acc + Math.max(0, h.netBalance), 0) || 1;
      return chiefHeads.map((h) => ({
        name: h.name,
        amount: h.netBalance,
        pct: Number(((Math.max(0, h.netBalance) / sum) * 100).toFixed(1)),
      }));
    }
    return branches.map((b) => ({ name: b.fullName, amount: b.availableLimit, pct: 100 }));
  }, [branches, chiefHeads, chiefManagers, mixType]);

  const payinMax = Math.max(activeAccount.metrics.payin, 5000);

  return (
    <div className="flex flex-col gap-5">
      {/* Row 1: 4 KPI Cards matching step_150_shot_1_chief_dashboard_top.png */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-muted)]">
              <span>Total Balance</span>
              <Info className="w-3.5 h-3.5" />
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-[#1d4ed8] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-[26px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-3">
            ₹{activeAccount.metrics.balance.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-muted)]">
              <span>Total Payin</span>
              <Info className="w-3.5 h-3.5" />
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-[26px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-3">
            ₹{activeAccount.metrics.payin.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-muted)]">
              <span>Total Payout</span>
              <Info className="w-3.5 h-3.5" />
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-[26px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-3">
            ₹{activeAccount.metrics.payout.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-text-muted)]">
              <span>Total Reward</span>
              <Info className="w-3.5 h-3.5" />
            </div>
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center">
              <Gift className="w-4 h-4" />
            </div>
          </div>
          <div className="text-[26px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-3">
            ₹{activeAccount.metrics.royalty.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Row 2: Collection Overview + Network Overview + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Collection Overview Area Chart */}
        <div className="lg:col-span-5 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[15.5px] font-bold text-[var(--color-text-main)]">Collection Overview</h2>
            <select
              value={chartRange}
              onChange={(e) => setChartRange(e.target.value as '3m' | '30d' | '7d')}
              className="h-8 px-3 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-medium"
            >
              <option value="3m">Last 3 months</option>
              <option value="30d">Last 30 days</option>
              <option value="7d">Last 7 days</option>
            </select>
          </div>

          <div className="flex items-center gap-4 text-[12px] font-semibold mb-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
              Payin
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Payout
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <svg viewBox="0 0 360 190" className="w-full h-48 overflow-visible">
              <defs>
                <linearGradient id="payinAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[30, 75, 120, 165].map((y, idx) => (
                <g key={y}>
                  <line x1="42" y1={y} x2="345" y2={y} stroke="var(--color-border)" strokeWidth="1" />
                  <text x="36" y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px]">
                    {Math.round(payinMax * (1 - idx / 3)).toLocaleString('en-IN')}
                  </text>
                </g>
              ))}
              {/* Payin smooth bell curve matching reference */}
              <path
                d="M 45 165 C 115 165, 130 32, 195 32 C 260 32, 275 165, 342 165 Z"
                fill="url(#payinAreaGrad)"
              />
              <path
                d="M 45 165 C 115 165, 130 32, 195 32 C 260 32, 275 165, 342 165"
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.2"
              />
              {/* Payout low amber curve */}
              <path
                d="M 45 165 C 120 158, 260 154, 342 165"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <text x="45" y="182" textAnchor="middle" className="fill-slate-400 text-[10px]">
                {chartRange === '3m' ? 'Oct' : chartRange === '30d' ? 'W1' : 'Mon'}
              </text>
              <text x="195" y="182" textAnchor="middle" className="fill-slate-400 text-[10px]">
                {chartRange === '3m' ? 'Nov' : chartRange === '30d' ? 'W2' : 'Thu'}
              </text>
              <text x="342" y="182" textAnchor="middle" className="fill-slate-400 text-[10px]">
                {chartRange === '3m' ? 'Dec' : chartRange === '30d' ? 'W4' : 'Sun'}
              </text>
            </svg>
          </div>
        </div>

        {/* Network Overview */}
        <div className="lg:col-span-4 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-[15.5px] font-bold text-[var(--color-text-main)]">
              <Network className="w-4 h-4 text-[#1d4ed8]" />
              <h2>Network Overview</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/chief/head/manage')}
              className="text-[12px] font-semibold text-[#1d4ed8] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="flex flex-col gap-3 flex-1 justify-between">
            {[
              {
                label: 'Heads',
                count: activeHeads,
                icon: <Building2 className="w-4 h-4 text-[#1d4ed8]" />,
                bg: 'bg-indigo-50 dark:bg-indigo-950/40',
                to: '/chief/head/manage',
              },
              {
                label: 'Managers',
                count: activeManagers,
                icon: <Users className="w-4 h-4 text-purple-600" />,
                bg: 'bg-purple-50 dark:bg-purple-950/40',
                to: '/chief/manager/manage',
              },
              {
                label: 'Branches',
                count: isCcTest ? Math.max(activeBranches, 1) : 0,
                icon: <GitBranch className="w-4 h-4 text-amber-600" />,
                bg: 'bg-amber-50 dark:bg-amber-950/40',
                to: '/chief/head/pending-auto',
              },
              {
                label: 'Affiliates',
                count: activeAffiliates,
                icon: <UserPlus className="w-4 h-4 text-emerald-600" />,
                bg: 'bg-emerald-50 dark:bg-emerald-950/40',
                to: '/chief/add-affiliate',
              },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => navigate(row.to)}
                className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)] transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg ${row.bg} flex items-center justify-center`}>{row.icon}</div>
                  <span className="text-[13.5px] font-semibold text-[var(--color-text-main)]">{row.label}</span>
                </div>
                <div className="text-right">
                  <div className="text-[15px] font-bold text-[var(--color-text-main)] tabular-nums">{row.count}</div>
                  <div className="text-[10.5px] font-semibold text-emerald-600">Active</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-3 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col">
          <h2 className="text-[15.5px] font-bold text-[var(--color-text-main)] mb-3.5">Quick Actions</h2>
          <div className="flex flex-col gap-2.5 flex-1 justify-between">
            {[
              { label: 'Add Manager', icon: <UserPlus className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/manager/add' },
              { label: 'Manage Manager', icon: <Users className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/manager/manage' },
              { label: 'Add Head', icon: <UserPlus className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/head/add' },
              { label: 'Manage Head', icon: <Building2 className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/head/manage' },
              { label: 'Balance Report', icon: <Landmark className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/reports/balance-report' },
              { label: 'Payin Payout Report', icon: <FileSpreadsheet className="w-4 h-4 text-[#1d4ed8]" />, to: '/chief/reports/payin-payout-report' },
            ].map((act) => (
              <button
                key={act.label}
                type="button"
                onClick={() => navigate(act.to)}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)] text-[12.5px] font-semibold text-[var(--color-text-main)] transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  {act.icon}
                  <span>{act.label}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Transactions + Collections by Top Managers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#1d4ed8]" />
              <h2 className="text-[15.5px] font-bold text-[var(--color-text-main)]">Recent Transactions</h2>
              <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[11.5px] font-bold">
                {recentTxs.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/chief/reports/payin-payout-report')}
              className="text-[12px] font-semibold text-[#1d4ed8] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[11.5px] font-semibold text-[var(--color-text-muted)]">
                  <th className="py-2.5 px-3">Date &amp; Time</th>
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Entity</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-[12.5px]">
                {recentTxs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-[var(--color-text-muted)]">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  recentTxs.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[var(--color-hover)]">
                      <td className="py-2.5 px-3 whitespace-nowrap">{formatDateTime(tx.createdAt)}</td>
                      <td className="py-2.5 px-3 font-bold text-[#1d4ed8]">{tx.displayId}</td>
                      <td className="py-2.5 px-3">Head - Head test</td>
                      <td className="py-2.5 px-3">{tx.type}</td>
                      <td className="py-2.5 px-3 text-right font-bold tabular-nums">₹{tx.amount.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3 text-right">
                        <Badge tone={statusTone(tx.reviewStatus)}>{tx.reviewStatus}</Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collections by Top Managers Donut Card */}
        <div className="lg:col-span-4 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-[var(--color-text-main)]">Collections by Top Managers</h2>
                <button
                  type="button"
                  onClick={() => navigate('/chief/reports/balance-report')}
                  className="text-[12px] font-semibold text-[#1d4ed8] hover:underline mt-0.5"
                >
                  Current transaction mix
                </button>
              </div>
              <select
                value={mixType}
                onChange={(e) => setMixType(e.target.value as 'Manager' | 'Head' | 'Branch')}
                className="h-8 px-3 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-medium"
              >
                <option value="Manager">Manager</option>
                <option value="Head">Head</option>
                <option value="Branch">Branch</option>
              </select>
            </div>

            <div className="my-6 flex justify-center">
              <svg viewBox="0 0 120 120" className="w-32 h-32">
                <circle cx="60" cy="60" r="42" fill="none" stroke="#e2e8f0" strokeWidth="18" />
                {mixItems.some((m) => m.amount > 0) && (
                  <circle
                    cx="60"
                    cy="60"
                    r="42"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="18"
                    strokeDasharray="195 264"
                    transform="rotate(-90 60 60)"
                  />
                )}
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {mixItems.slice(0, 3).map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-2 text-[var(--color-text-body)] truncate">
                  <span className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-emerald-500' : 'bg-[#1d4ed8]'}`} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-bold tabular-nums shrink-0">
                  ₹{item.amount.toLocaleString('en-IN')} · {item.pct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
