import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  LayoutGrid,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';

export const HeadNewDashboardPage: React.FC = () => {
  const { transactions, threads, pushToast } = usePartner();
  const navigate = useNavigate();

  const [modePill, setModePill] = useState<'P2P' | 'P2A' | 'Payout'>('P2P');
  const [activeCard, setActiveCard] = useState<'live' | 'payin' | 'payout' | 'action'>('live');
  const [payinSort, setPayinSort] = useState<'newest' | 'oldest'>('newest');
  const [payoutSort, setPayoutSort] = useState<'newest' | 'oldest'>('newest');
  const [actionFilter, setActionFilter] = useState<'All' | 'Hold' | 'Pending'>('All');

  const pendingPayins = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'PAYIN' && t.reviewStatus === 'Pending')
        .sort((a, b) =>
          payinSort === 'newest'
            ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ),
    [payinSort, transactions]
  );

  const pendingPayouts = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'PAYOUT' && t.reviewStatus === 'Pending')
        .sort((a, b) =>
          payoutSort === 'newest'
            ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ),
    [payoutSort, transactions]
  );

  const actionThreads = useMemo(
    () =>
      threads.filter((t) => {
        if (actionFilter === 'Pending') return t.status === 'Pending';
        if (actionFilter === 'Hold') return t.queryMessage.toLowerCase().includes('hold');
        return t.status === 'Pending';
      }),
    [actionFilter, threads]
  );

  const totalPendingPayin = pendingPayins.reduce((s, t) => s + t.amount, 0);
  const totalPendingPayout = pendingPayouts.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Mode Pills matching step_166_shot_1_head_new_dashboard.png */}
      <div>
        <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">My Workspace</h1>
        <p className="text-[12.5px] text-[var(--color-text-muted)]">
          Monitor payins, payouts and transaction analytics in real-time
        </p>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          {([
            { id: 'P2P', dot: 'bg-emerald-500' },
            { id: 'P2A', dot: 'bg-rose-500' },
            { id: 'Payout', dot: 'bg-emerald-500' },
          ] as const).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setModePill(pill.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-semibold transition-colors ${
                modePill === pill.id
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-[var(--color-bg-card)] border-[var(--color-border)] text-[var(--color-text-body)]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${pill.dot}`} />
              <span>{pill.id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 Summary View Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setActiveCard('live')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeCard === 'live'
              ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-[#1d4ed8] shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-[#1d4ed8] flex items-center justify-center">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[14px] font-bold">Live Status</div>
              <div className="text-[12px] text-[var(--color-text-muted)]">Grid view</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCard('payin')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeCard === 'payin'
              ? 'bg-emerald-50/60 border-emerald-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold">Pending Pay-Ins</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11.5px] font-bold">
              {pendingPayins.length}
            </span>
          </div>
          <div className="mt-3 text-[13px] font-bold text-emerald-700 tabular-nums">
            ₹{totalPendingPayin.toLocaleString('en-IN')}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCard('payout')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeCard === 'payout'
              ? 'bg-rose-50/60 border-rose-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold">Pending Payout</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11.5px] font-bold">
              {pendingPayouts.length}
            </span>
          </div>
          <div className="mt-3 text-[13px] font-bold text-rose-600 tabular-nums">
            ₹{totalPendingPayout.toLocaleString('en-IN')}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveCard('action')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeCard === 'action'
              ? 'bg-amber-50/60 border-amber-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)]'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold">Action Required</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[11.5px] font-bold">
              {actionThreads.length}
            </span>
          </div>
          <div className="mt-3 text-[13px] font-bold text-amber-700 tabular-nums">
            ₹{actionThreads.reduce((s, t) => s + t.amount, 0).toLocaleString('en-IN')}
          </div>
        </button>
      </div>

      {/* 3-Section Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pending Pay-Ins Column */}
        {(activeCard === 'live' || activeCard === 'payin') && (
          <div className={`bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-card ${activeCard === 'payin' ? 'lg:col-span-3' : ''}`}>
            <div className="px-4 py-3 bg-emerald-50/70 dark:bg-emerald-950/20 border-b border-[var(--color-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-extrabold text-emerald-900 dark:text-emerald-200 uppercase">Pending Pay-Ins</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-emerald-700 text-[11px] font-bold">{pendingPayins.length}</span>
              </div>
              <button type="button" onClick={() => navigate('/head/reports/funds/payin/bank')} className="text-[12px] font-semibold text-[#1d4ed8] hover:underline">
                See All
              </button>
            </div>
            <div className="p-4 flex items-center justify-between border-b border-[var(--color-border)] text-[12px]">
              <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold">
                Total: ₹{totalPendingPayin.toLocaleString('en-IN')}
              </span>
              <select
                value={payinSort}
                onChange={(e) => setPayinSort(e.target.value as 'newest' | 'oldest')}
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
            <div className="p-4 flex flex-col gap-2.5 max-h-[380px] overflow-y-auto">
              {pendingPayins.length === 0 ? (
                <div className="py-12 text-center">
                  <Landmark className="w-8 h-8 text-[#1d4ed8] mx-auto mb-2 opacity-60" />
                  <div className="text-[13.5px] font-bold">No Pending Transactions</div>
                  <div className="text-[12px] text-[var(--color-text-muted)]">All payins are completed</div>
                </div>
              ) : (
                pendingPayins.slice(0, 6).map((t) => (
                  <div key={t.id} className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[13px] font-bold text-[#1d4ed8]">{t.displayId}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{t.portalName} · {t.paymentMode}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13.5px] font-bold tabular-nums">₹{t.amount.toLocaleString('en-IN')}</div>
                      <Badge tone={statusTone(t.reviewStatus)}>{t.reviewStatus}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Pending Payout Column */}
        {(activeCard === 'live' || activeCard === 'payout') && (
          <div className={`bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-card ${activeCard === 'payout' ? 'lg:col-span-3' : ''}`}>
            <div className="px-4 py-3 bg-rose-50/70 dark:bg-rose-950/20 border-b border-[var(--color-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-extrabold text-rose-900 dark:text-rose-200 uppercase">Pending Payout</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-rose-700 text-[11px] font-bold">{pendingPayouts.length}</span>
              </div>
              <button type="button" onClick={() => navigate('/head/reports/funds/payout/payout')} className="text-[12px] font-semibold text-[#1d4ed8] hover:underline">
                See All
              </button>
            </div>
            <div className="p-4 flex items-center justify-between border-b border-[var(--color-border)] text-[12px]">
              <span className="px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 font-bold">
                Total: ₹{totalPendingPayout.toLocaleString('en-IN')}
              </span>
              <select
                value={payoutSort}
                onChange={(e) => setPayoutSort(e.target.value as 'newest' | 'oldest')}
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>
            </div>
            <div className="p-4 flex flex-col gap-2.5 max-h-[380px] overflow-y-auto">
              {pendingPayouts.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="text-[13.5px] font-bold">No Pending Payouts</div>
                  <div className="text-[12px] text-[var(--color-text-muted)]">All payout requests are processed</div>
                </div>
              ) : (
                pendingPayouts.slice(0, 6).map((t) => (
                  <div key={t.id} className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[13px] font-bold text-[#1d4ed8]">{t.displayId}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{t.portalName} · {t.paymentMode}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13.5px] font-bold tabular-nums">₹{t.amount.toLocaleString('en-IN')}</div>
                      <Badge tone={statusTone(t.reviewStatus)}>{t.reviewStatus}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Action Required Column */}
        {(activeCard === 'live' || activeCard === 'action') && (
          <div className={`bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-card ${activeCard === 'action' ? 'lg:col-span-3' : ''}`}>
            <div className="px-4 py-3 bg-amber-50/70 dark:bg-amber-950/20 border-b border-[var(--color-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-extrabold text-amber-900 dark:text-amber-200 uppercase">Action Required</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-amber-700 text-[11px] font-bold">{actionThreads.length}</span>
              </div>
              <button type="button" onClick={() => navigate('/head/chat')} className="text-[12px] font-semibold text-[#1d4ed8] hover:underline">
                See All
              </button>
            </div>
            <div className="p-4 flex items-center justify-between border-b border-[var(--color-border)] text-[12px]">
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value as 'All' | 'Hold' | 'Pending')}
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
              >
                <option value="All">All</option>
                <option value="Hold">Hold</option>
                <option value="Pending">Pending</option>
              </select>
              <button
                type="button"
                onClick={() => pushToast({ type: 'info', title: 'Action Queue Refreshed' })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>
            <div className="p-4 flex flex-col gap-2.5 max-h-[380px] overflow-y-auto">
              {actionThreads.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="text-[13.5px] font-bold">Nothing needs action</div>
                  <div className="text-[12px] text-[var(--color-text-muted)]">All clear for now</div>
                </div>
              ) : (
                actionThreads.slice(0, 6).map((thr) => (
                  <div key={thr.id} className="p-3 rounded-xl border border-amber-200/80 bg-amber-50/40 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-[#1d4ed8]">{thr.threadCode} · {thr.type}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)] truncate">{thr.queryMessage}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/head/chat?thread=${thr.threadCode}`)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1d4ed8] text-white text-[11px] font-bold"
                    >
                      <MessageSquare className="w-3 h-3" /> Chat
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
