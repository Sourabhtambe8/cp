import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpDown,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  LayoutGrid,
  List,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PaginationBar } from '../../components/common/PaginationBar';
import { LinkTransactionPanel } from '../../components/forms/LinkTransactionPanel';
import { SelfKioskView } from '../../components/forms/SelfKioskView';
import {
  ActionColumnItem,
  ActionRequiredCard,
  PendingPayinCard,
  PendingPayoutCard,
} from '../../components/dashboard/LiveStatusCards';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { UserSummaryDrawer } from '../../components/modals/UserSummaryDrawer';
import { CurrencyCode, Transaction, TransactionType } from '../../types';
import { exportToCsv } from '../../utils/exportCsv';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

type ActiveView = 'live' | 'pending-payins' | 'pending-payouts' | 'action-required' | 'self';
type SortMode = 'newest' | 'oldest' | 'amount-desc' | 'amount-asc';

const SORT_LABELS: Record<SortMode, string> = {
  newest: 'Time: Newest First',
  oldest: 'Time : Oldest First',
  'amount-desc': 'Amount: High → Low',
  'amount-asc': 'Amount: Low → High',
};

function sortItems<T extends { createdAt: string; amount: number }>(items: T[], mode: SortMode): T[] {
  const copy = [...items];
  copy.sort((a, b) => {
    if (mode === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (mode === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (mode === 'amount-desc') return b.amount - a.amount;
    return a.amount - b.amount;
  });
  return copy;
}

export const DashboardPage: React.FC = () => {
  const {
    transactions,
    threads,
    portals,
    updateThreadStatus,
    updateTransactionStatus,
    assignTransactionUserLabel,
    assignTransactionUserId,
    togglePayoutProcess,
    createTransaction,
    pushToast,
  } = usePartner();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlView = searchParams.get('activeView') as ActiveView | null;
  const activeView: ActiveView =
    urlView && ['live', 'pending-payins', 'pending-payouts', 'action-required', 'self'].includes(urlView)
      ? urlView
      : 'live';
  const selfType: TransactionType = searchParams.get('type')?.toLowerCase() === 'payout' ? 'PAYOUT' : 'PAYIN';
  const selfCurrency: CurrencyCode = (searchParams.get('currency')?.toUpperCase() as CurrencyCode) || 'INR';

  const setActiveView = (next: ActiveView) => {
    if (next === 'live') {
      setSearchParams({ activeView: 'live' });
    } else if (next === 'self') {
      setSearchParams({ activeView: 'self', type: selfType.toLowerCase(), currency: selfCurrency });
    } else {
      setSearchParams({ activeView: next });
    }
  };

  const openSelfKiosk = (type: TransactionType, currency: CurrencyCode) => {
    setSelfKioskMenuOpen(false);
    setLinkDrawerOpen(false);
    setSearchParams({
      activeView: 'self',
      type: type.toLowerCase(),
      currency,
    });
  };

  const [linkDrawerOpen, setLinkDrawerOpen] = useState(false);
  const [selfKioskMenuOpen, setSelfKioskMenuOpen] = useState(false);

  const [autoRefreshSec, setAutoRefreshSec] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<string>(
    new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
  );
  const [mobileTab, setMobileTab] = useState<'payins' | 'payouts' | 'action'>('payins');

  // Column sort states
  const [payinSort, setPayinSort] = useState<SortMode>('newest');
  const [payoutSort, setPayoutSort] = useState<SortMode>('newest');
  const [actionSort, setActionSort] = useState<SortMode>('newest');
  const [openSortMenu, setOpenSortMenu] = useState<'payin' | 'payout' | 'action' | null>(null);

  // Action Required Filter Popover
  const [actionFilterOpen, setActionFilterOpen] = useState(false);
  const [actionFilterKind, setActionFilterKind] = useState<'All' | 'Pay-In' | 'Payout' | 'Threads' | 'Approval'>('All');

  // List view filters
  const [filterPortal, setFilterPortal] = useState('ALL');
  const [filterCurrency, setFilterCurrency] = useState('ALL');
  const [filterMode, setFilterMode] = useState('ALL');
  const [filterTxType, setFilterTxType] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Detail Modals
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!autoRefreshSec) return;
    const ms = Number(autoRefreshSec) * 1000;
    const id = window.setInterval(() => {
      setLastUpdated(
        new Date().toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    }, ms);
    return () => window.clearInterval(id);
  }, [autoRefreshSec]);

  const pendingPayins = useMemo(
    () =>
      sortItems(
        transactions.filter((t) => t.type === 'PAYIN' && t.reviewStatus === 'Pending'),
        payinSort
      ),
    [payinSort, transactions]
  );

  const pendingPayouts = useMemo(
    () =>
      sortItems(
        transactions.filter((t) => t.type === 'PAYOUT' && t.reviewStatus === 'Pending'),
        payoutSort
      ),
    [payoutSort, transactions]
  );

  const pendingThreads = useMemo(() => threads.filter((t) => t.status === 'Pending'), [threads]);

  const actionItems: ActionColumnItem[] = useMemo(() => {
    const txAction = transactions.filter(
      (t) => t.reviewStatus === 'Action Required' || t.reviewStatus === 'Hold'
    );
    const items: ActionColumnItem[] = [
      ...pendingThreads.map((thr) => ({
        kind: 'THREAD' as const,
        id: thr.id,
        code: thr.threadCode,
        txType: thr.type,
        portalName: thr.portalName,
        amount: thr.amount,
        currency: thr.currency,
        message: thr.queryMessage,
        senderRole: thr.senderRole,
        createdAt: thr.createdAt,
        ageLabel: thr.ageLabel,
        status: thr.status,
        linkedTx: transactions.find((tx) => tx.displayId === thr.transactionId) || null,
        thread: thr,
      })),
      ...txAction
        .filter((tx) => !pendingThreads.some((thr) => thr.transactionId === tx.displayId))
        .map((tx) => ({
          kind: tx.type,
          id: tx.id,
          code: tx.displayId,
          txType: tx.type,
          portalName: tx.portalName,
          amount: tx.amount,
          currency: tx.currency,
          message: tx.remarks || 'Requires manual CP review',
          senderRole: tx.category.toUpperCase(),
          createdAt: tx.createdAt,
          ageLabel: tx.timeAgoLabel || '1m ago',
          status: tx.reviewStatus,
          linkedTx: tx,
        })),
    ];

    const filtered = items.filter((item) => {
      if (actionFilterKind === 'Threads') return item.kind === 'THREAD';
      if (actionFilterKind === 'Pay-In') return item.txType === 'PAYIN';
      if (actionFilterKind === 'Payout') return item.txType === 'PAYOUT';
      if (actionFilterKind === 'Approval') return item.linkedTx?.paidByBranch || item.kind !== 'THREAD';
      return true;
    });

    return sortItems(filtered, actionSort);
  }, [actionFilterKind, actionSort, pendingThreads, transactions]);

  const totalPendingPayinAmt = pendingPayins.reduce((s, t) => s + t.convertedAmount, 0);
  const totalPendingPayoutAmt = pendingPayouts.reduce((s, t) => s + t.convertedAmount, 0);
  const totalActionAmt = actionItems.reduce((s, i) => s + i.amount, 0);

  const listRows = useMemo(() => {
    const base =
      activeView === 'pending-payins'
        ? pendingPayins
        : activeView === 'pending-payouts'
        ? pendingPayouts
        : transactions.filter(
            (t) =>
              t.reviewStatus === 'Action Required' ||
              t.reviewStatus === 'Hold' ||
              pendingThreads.some((thr) => thr.transactionId === t.displayId)
          );

    return base.filter((t) => {
      if (filterPortal !== 'ALL' && t.portalName !== filterPortal) return false;
      if (filterCurrency !== 'ALL' && t.currency !== filterCurrency) return false;
      if (filterMode !== 'ALL' && t.paymentMode !== filterMode) return false;
      if (activeView === 'action-required' && filterTxType !== 'ALL' && t.type !== filterTxType) return false;
      if (fromDate && new Date(t.createdAt) < new Date(fromDate)) return false;
      if (toDate && new Date(t.createdAt) > new Date(`${toDate}T23:59:59`)) return false;
      return true;
    });
  }, [activeView, filterCurrency, filterMode, filterPortal, filterTxType, fromDate, pendingPayins, pendingPayouts, pendingThreads, toDate, transactions]);

  const pagedRows = useMemo(
    () => listRows.slice((page - 1) * pageSize, page * pageSize),
    [listRows, page, pageSize]
  );

  const pageHeading =
    activeView === 'self'
      ? 'Self Kiosk Transaction'
      : activeView === 'live'
      ? 'Live Status'
      : activeView === 'pending-payins'
      ? 'Pending Pay-Ins'
      : activeView === 'pending-payouts'
      ? 'Pending Payouts'
      : 'Action Required';

  const handleManualRefresh = () => {
    setLastUpdated(
      new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    );
    pushToast({ type: 'info', title: 'Live Status Refreshed', description: 'Queues synchronized.' });
  };

  const handleExportList = () => {
    exportToCsv(
      `lazerpay-${activeView}.csv`,
      ['Display ID', 'Type', 'Portal', 'User ID', 'Amount', 'Currency', 'Mode', 'UTR', 'Review Status', 'Date'],
      listRows.map((t) => [
        t.displayId,
        t.type,
        t.portalName,
        t.userId,
        t.amount,
        t.currency,
        t.paymentMode,
        t.utr,
        t.reviewStatus,
        formatDateTime(t.createdAt),
      ])
    );
    pushToast({ type: 'success', title: 'CSV Exported', description: `${listRows.length} rows exported.` });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Title + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-[var(--color-text-main)] tracking-tight">{pageHeading}</h1>

        <div className="flex items-center gap-2.5 relative">
          {(linkDrawerOpen || activeView === 'self') && (
            <button
              type="button"
              onClick={() => {
                if (linkDrawerOpen) {
                  setLinkDrawerOpen(false);
                } else {
                  setActiveView('live');
                }
              }}
              aria-label={linkDrawerOpen ? 'Collapse Link Transaction' : 'Back to Live Status'}
              className="w-9 h-9 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] inline-flex items-center justify-center hover:bg-[var(--color-hover)] text-[var(--color-text-main)] shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <Button
            type="button"
            variant="primary"
            onClick={() => setLinkDrawerOpen((o) => !o)}
            className="rounded-xl px-4 h-10"
          >
            <span>Link Transaction</span>
            {linkDrawerOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>

          <div className="relative">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSelfKioskMenuOpen((o) => !o)}
              className="rounded-xl px-4 h-10"
            >
              <span>Self Kiosk</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${selfKioskMenuOpen ? 'rotate-180' : ''}`} />
            </Button>

            {selfKioskMenuOpen && (
              <div className="absolute right-0 top-[46px] w-60 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-3 z-40">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] px-1 mb-2">
                  INR · Manual Kiosk
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openSelfKiosk('PAYIN', 'INR')}
                    className="h-9 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 text-[12.5px] font-bold transition-colors"
                  >
                    Pay In
                  </button>
                  <button
                    type="button"
                    onClick={() => openSelfKiosk('PAYOUT', 'INR')}
                    className="h-9 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 text-[12.5px] font-bold transition-colors"
                  >
                    Pay Out
                  </button>
                </div>

                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] px-1 mt-3 mb-1.5">
                  USDT · Crypto Kiosk
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openSelfKiosk('PAYIN', 'USDT')}
                    className="h-8 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[12px] font-semibold"
                  >
                    USDT Pay In
                  </button>
                  <button
                    type="button"
                    onClick={() => openSelfKiosk('PAYOUT', 'USDT')}
                    className="h-8 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[12px] font-semibold"
                  >
                    USDT Pay Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Transaction Configuration Panel */}
      {linkDrawerOpen && <LinkTransactionPanel onClose={() => setLinkDrawerOpen(false)} />}

      {/* 4 Top View Selector Cards matching step_24_shot_1.png */}
      {activeView !== 'self' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => {
            setActiveView('live');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeView === 'live'
              ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)] hover:border-indigo-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100/80 dark:bg-indigo-900/50 text-[#1d4ed8] dark:text-indigo-300 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-[var(--color-text-main)]">Live Status</div>
              <div className="text-[12px] text-[var(--color-text-muted)]">Grid view</div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView('pending-payins');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeView === 'pending-payins'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)] hover:border-emerald-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[var(--color-text-main)]">Pending Pay-Ins</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[12px] font-bold">
              {pendingPayins.length}
            </span>
          </div>
          <div className="mt-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-[11.5px] font-bold tabular-nums">
              Total: ₹{totalPendingPayinAmt.toLocaleString('en-IN')}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView('pending-payouts');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeView === 'pending-payouts'
              ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)] hover:border-rose-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100/80 dark:bg-rose-900/50 text-rose-600 flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[var(--color-text-main)]">Pending Payout</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[12px] font-bold">
              {pendingPayouts.length}
            </span>
          </div>
          <div className="mt-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-rose-100/80 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200 text-[11.5px] font-bold tabular-nums">
              Total: ₹{totalPendingPayoutAmt.toLocaleString('en-IN')}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView('action-required');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeView === 'action-required'
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400 shadow-sm'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border)] hover:border-amber-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100/80 dark:bg-amber-900/50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[var(--color-text-main)]">Action Required</div>
                <div className="text-[12px] text-[var(--color-text-muted)]">List view</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[12px] font-bold">
              {actionItems.length}
            </span>
          </div>
          <div className="mt-3">
            <span className="inline-block px-2.5 py-1 rounded-md bg-amber-100/80 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-[11.5px] font-bold tabular-nums">
              Total: ₹{totalActionAmt.toLocaleString('en-IN')}
            </span>
          </div>
        </button>
      </div>
      )}

      {activeView === 'self' ? (
        <SelfKioskView
          type={selfType}
          currency={selfCurrency}
          onChangeParams={(nextType, nextCurrency) => openSelfKiosk(nextType, nextCurrency)}
          onBackToLive={() => setActiveView('live')}
          onInspectTransaction={(tx) => setSelectedTx(tx)}
        />
      ) : activeView === 'live' ? (
        <>
          {/* Refresh Controls Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 text-[12.5px]">
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex items-center gap-1.5 text-[var(--color-text-body)] hover:text-[#1d4ed8] font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh now
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[var(--color-text-muted)]">Auto Refresh :</span>
              <select
                value={autoRefreshSec}
                onChange={(e) => setAutoRefreshSec(e.target.value)}
                aria-label="Auto Refresh interval"
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
              >
                <option value="">Select interval</option>
                <option value="10">10 sec</option>
                <option value="20">20 sec</option>
                <option value="30">30 sec</option>
                <option value="60">60 sec</option>
              </select>
            </div>
          </div>

          {/* Mobile Tab Switcher matching step_16_shot_1.png */}
          <div className="grid grid-cols-3 lg:hidden rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] p-1 text-[12px] font-bold">
            <button
              type="button"
              onClick={() => setMobileTab('payins')}
              className={`py-2 rounded-lg ${mobileTab === 'payins' ? 'bg-emerald-50 text-emerald-700' : 'text-[var(--color-text-muted)]'}`}
            >
              Pay-Ins ({pendingPayins.length})
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('payouts')}
              className={`py-2 rounded-lg ${mobileTab === 'payouts' ? 'bg-rose-50 text-rose-700' : 'text-[var(--color-text-muted)]'}`}
            >
              Payouts ({pendingPayouts.length})
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('action')}
              className={`py-2 rounded-lg ${mobileTab === 'action' ? 'bg-amber-50 text-amber-700' : 'text-[var(--color-text-muted)]'}`}
            >
              Action ({actionItems.length})
            </button>
          </div>

          {/* 3 Live Status Columns matching step_24_shot_1.png */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            {/* Column 1: Pending Pay-Ins */}
            <section
              className={`rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-[var(--color-bg-card)] overflow-hidden min-h-[420px] flex flex-col ${
                mobileTab !== 'payins' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="p-3.5 bg-emerald-50/75 dark:bg-emerald-950/30 border-b border-emerald-200/80 dark:border-emerald-900">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white inline-flex items-center justify-center">
                      <ArrowDownLeft className="w-4 h-4" />
                    </span>
                    <h2 className="text-[13px] font-extrabold tracking-wide text-[var(--color-text-main)] uppercase">
                      Pending Pay-Ins
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-emerald-200 text-[11px] font-bold">
                      {pendingPayins.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('pending-payins')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    See All
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 relative">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-[11.5px] font-bold tabular-nums">
                    Total: ₹{totalPendingPayinAmt.toLocaleString('en-IN')}
                  </span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenSortMenu((m) => (m === 'payin' ? null : 'payin'))}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold inline-flex items-center gap-1"
                    >
                      {SORT_LABELS[payinSort]} <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {openSortMenu === 'payin' && (
                      <div className="absolute right-0 mt-1 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1 z-20">
                        {(Object.keys(SORT_LABELS) as SortMode[]).map((sm) => (
                          <button
                            key={sm}
                            type="button"
                            onClick={() => {
                              setPayinSort(sm);
                              setOpenSortMenu(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-[12px] ${
                              payinSort === sm ? 'bg-indigo-50 text-[#1d4ed8] font-bold' : 'hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {SORT_LABELS[sm]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3.5 flex flex-col gap-3 flex-1 max-h-[600px] overflow-y-auto">
                {pendingPayins.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-[12.5px] text-[var(--color-text-muted)] py-16">
                    No pending pay-ins right now.
                  </div>
                ) : (
                  pendingPayins.map((tx) => (
                    <PendingPayinCard
                      key={tx.id}
                      tx={tx}
                      onSelect={(item) => setSelectedTx(item)}
                      onApprove={(txId) => updateTransactionStatus(txId, 'Approved', 'Quick approved from Live Status')}
                      onReject={(txId) => updateTransactionStatus(txId, 'Rejected', 'Quick rejected from Live Status')}
                      onOpenUserDrawer={(uid) => setSelectedUserId(uid)}
                    />
                  ))
                )}
              </div>
            </section>

            {/* Column 2: Pending Payout */}
            <section
              className={`rounded-2xl border border-rose-200 dark:border-rose-900 bg-[var(--color-bg-card)] overflow-hidden min-h-[420px] flex flex-col ${
                mobileTab !== 'payouts' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="p-3.5 bg-rose-50/75 dark:bg-rose-950/30 border-b border-rose-200/80 dark:border-rose-900">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-rose-600 text-white inline-flex items-center justify-center">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                    <h2 className="text-[13px] font-extrabold tracking-wide text-[var(--color-text-main)] uppercase">
                      Pending Payout
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-rose-200 text-[11px] font-bold">
                      {pendingPayouts.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('pending-payouts')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    See All
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 relative">
                  <span className="px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 text-[11.5px] font-bold tabular-nums">
                    Total: ₹{totalPendingPayoutAmt.toLocaleString('en-IN')}
                  </span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenSortMenu((m) => (m === 'payout' ? null : 'payout'))}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold inline-flex items-center gap-1"
                    >
                      {SORT_LABELS[payoutSort]} <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {openSortMenu === 'payout' && (
                      <div className="absolute right-0 mt-1 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1 z-20">
                        {(Object.keys(SORT_LABELS) as SortMode[]).map((sm) => (
                          <button
                            key={sm}
                            type="button"
                            onClick={() => {
                              setPayoutSort(sm);
                              setOpenSortMenu(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-[12px] ${
                              payoutSort === sm ? 'bg-indigo-50 text-[#1d4ed8] font-bold' : 'hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {SORT_LABELS[sm]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3.5 flex flex-col gap-3 flex-1 max-h-[600px] overflow-y-auto">
                {pendingPayouts.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-[12.5px] text-[var(--color-text-muted)] py-16">
                    No pending payouts right now.
                  </div>
                ) : (
                  pendingPayouts.map((tx) => (
                    <PendingPayoutCard
                      key={tx.id}
                      tx={tx}
                      onSelect={(item) => setSelectedTx(item)}
                      onApprove={(txId) => updateTransactionStatus(txId, 'Approved', 'Payout settled from Live Status')}
                      onReject={(txId) => updateTransactionStatus(txId, 'Rejected', 'Payout rejected from Live Status')}
                      onToggleProcess={togglePayoutProcess}
                      onAssignLabel={assignTransactionUserLabel}
                      onOpenUserDrawer={(uid) => setSelectedUserId(uid)}
                    />
                  ))
                )}
              </div>
            </section>

            {/* Column 3: Action Required */}
            <section
              className={`rounded-2xl border border-lime-200 dark:border-lime-900 bg-[var(--color-bg-card)] overflow-hidden min-h-[420px] flex flex-col ${
                mobileTab !== 'action' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="p-3.5 bg-lime-50/80 dark:bg-lime-950/20 border-b border-lime-200/80 dark:border-lime-900">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-lime-600 text-white inline-flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </span>
                    <h2 className="text-[13px] font-extrabold tracking-wide text-[var(--color-text-main)] uppercase">
                      Action Required
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-lime-200 text-[11px] font-bold">
                      {actionItems.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('action-required')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    See All
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 relative">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setActionFilterOpen((o) => !o)}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Filter: {actionFilterKind}
                    </button>

                    {actionFilterOpen && (
                      <div className="absolute left-0 mt-1.5 w-[232px] rounded-[12px] bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal z-30 overflow-hidden">
                        <div className="p-2 flex flex-col gap-0.5 text-[13px]">
                          {(
                            [
                              { key: 'Pay-In', label: 'Pay-In', count: actionItems.filter((i) => i.txType === 'PAYIN').length },
                              { key: 'Payout', label: 'Payout', count: actionItems.filter((i) => i.txType === 'PAYOUT').length },
                              { key: 'Threads', label: 'Threads', count: pendingThreads.length },
                              {
                                key: 'Approval',
                                label: 'Approval',
                                count: transactions.filter((t) => t.reviewStatus === 'Action Required' || t.reviewStatus === 'Hold').length,
                              },
                            ] as const
                          ).map((opt) => {
                            const checked = actionFilterKind === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => setActionFilterKind(checked ? 'All' : opt.key)}
                                className={`flex items-center justify-between px-3 py-2 rounded-[8px] transition-colors ${
                                  checked
                                    ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-[#1d4ed8] font-semibold'
                                    : 'text-[#455468] dark:text-slate-200 hover:bg-[var(--color-hover)] font-medium'
                                }`}
                              >
                                <span className="inline-flex items-center gap-2.5">
                                  <span
                                    className={`w-4 h-4 rounded-[4px] border flex items-center justify-center text-[10px] ${
                                      checked
                                        ? 'bg-[#1b4dff] border-[#1b4dff] text-white'
                                        : 'bg-[#0e0f110a] border-[#0e0f1129]'
                                    }`}
                                  >
                                    {checked ? '✓' : ''}
                                  </span>
                                  <span>{opt.label}</span>
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-card)] border border-[#1b38603d] text-[12px] text-[#8897ae] font-medium">
                                  {opt.count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-[var(--color-border)]">
                          <button
                            type="button"
                            onClick={() => {
                              setActionFilterKind('All');
                              setActionFilterOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#455468] dark:text-slate-300 hover:underline"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Clear All</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActionFilterOpen(false)}
                            className="px-3 py-1 rounded-[8px] bg-[#1b4dff] hover:bg-[#1440df] text-white text-[12px] font-medium shadow-xs"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenSortMenu((m) => (m === 'action' ? null : 'action'))}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] text-[11.5px] font-semibold inline-flex items-center gap-1"
                    >
                      {SORT_LABELS[actionSort]} <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {openSortMenu === 'action' && (
                      <div className="absolute right-0 mt-1 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1 z-20">
                        {(Object.keys(SORT_LABELS) as SortMode[]).map((sm) => (
                          <button
                            key={sm}
                            type="button"
                            onClick={() => {
                              setActionSort(sm);
                              setOpenSortMenu(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-[12px] ${
                              actionSort === sm ? 'bg-indigo-50 text-[#1d4ed8] font-bold' : 'hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {SORT_LABELS[sm]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3.5 flex flex-col gap-3 flex-1 max-h-[600px] overflow-y-auto">
                {actionItems.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-[12.5px] text-[var(--color-text-muted)] py-16">
                    No action-required items.
                  </div>
                ) : (
                  actionItems.map((item) => (
                    <ActionRequiredCard
                      key={item.id}
                      item={item}
                      onSelectTx={(tx) => setSelectedTx(tx)}
                      onOpenChat={(code) => navigate(`/commerce-partner/chat?thread=${code}`)}
                      onApproveAction={(it, reason) => {
                        if (it.kind === 'THREAD') {
                          updateThreadStatus(it.id, 'Resolved', reason);
                        }
                        if (it.linkedTx) {
                          updateTransactionStatus(it.linkedTx.id, 'Approved', reason);
                        }
                      }}
                      onRejectAction={(it, reason) => {
                        if (it.kind === 'THREAD') {
                          updateThreadStatus(it.id, 'Rejected', reason);
                        }
                        if (it.linkedTx) {
                          updateTransactionStatus(it.linkedTx.id, 'Rejected', reason);
                        }
                      }}
                      onAssignUserId={assignTransactionUserId}
                      onAssignUserLabel={assignTransactionUserLabel}
                      onSendAsNewPayout={(it) => {
                        const matchedPortal = portals.find((p) => p.name === it.portalName) ?? portals[0];
                        createTransaction({
                          type: 'PAYOUT',
                          portalId: matchedPortal.id,
                          userId: it.linkedTx?.userId || 'USR-4821',
                          userType: 'Existing User',
                          amount: it.amount,
                          currency: it.currency as CurrencyCode,
                          paymentMode: it.linkedTx?.paymentMode || 'IMPS',
                          utr: `NEW${Math.floor(10000000 + Math.random() * 89999999)}`,
                          category: 'Manual',
                          beneficiaryAccount: it.linkedTx?.beneficiaryAccount || it.linkedTx?.accountNo,
                          remarks: `Re-queued as new payout from ${it.code}`,
                          initialStatus: 'Pending',
                        });
                        if (it.kind === 'THREAD') {
                          updateThreadStatus(it.id, 'Resolved', 'Sent as new payout');
                        }
                        if (it.linkedTx) {
                          updateTransactionStatus(it.linkedTx.id, 'Rejected', 'Replaced by new payout');
                        }
                        pushToast({
                          type: 'success',
                          title: 'Sent as New Payout',
                          description: `Created fresh payout from ${it.code} in Pending Payout queue.`,
                        });
                      }}
                      onOpenUserDrawer={(uid) => setSelectedUserId(uid)}
                    />
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      ) : (
        /* List View for Pending Pay-Ins / Pending Payouts / Action Required */
        <div className="flex flex-col gap-4">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-[14px] font-bold">Filters</h2>
                <p className="text-[12px] text-[var(--color-text-muted)]">
                  Configure filters to generate custom referral &amp; agent commission pay-in report
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setFilterPortal('ALL');
                    setFilterCurrency('ALL');
                    setFilterMode('ALL');
                    setFilterTxType('ALL');
                    setFromDate('');
                    setToDate('');
                  }}
                >
                  Reset
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setPage(1);
                    handleManualRefresh();
                  }}
                >
                  Submit
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {activeView === 'action-required' && (
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">Transaction Type</label>
                  <select
                    value={filterTxType}
                    onChange={(e) => setFilterTxType(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                  >
                    <option value="ALL">All (3)</option>
                    <option value="PAYIN">Pay-In</option>
                    <option value="PAYOUT">Pay-Out</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Portal</label>
                <select
                  value={filterPortal}
                  onChange={(e) => setFilterPortal(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                >
                  <option value="ALL">All ({portals.length})</option>
                  {portals.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Currency</label>
                <select
                  value={filterCurrency}
                  onChange={(e) => setFilterCurrency(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                >
                  <option value="ALL">All</option>
                  <option value="INR">INR</option>
                  <option value="USDT">USDT</option>
                  <option value="AED">AED</option>
                  <option value="BDT">BDT</option>
                  <option value="USD">USD</option>
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Payment Mode</label>
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                >
                  <option value="ALL">All Methods</option>
                  <option value="UPI">UPI</option>
                  <option value="IMPS">IMPS</option>
                  <option value="NEFT">NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="AANI">AANI</option>
                  <option value="Crypto TRC20">Crypto TRC20</option>
                  <option value="Crypto ERC20">Crypto ERC20</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-2">
                <label className="block text-[11.5px] font-semibold mb-1">Date Range (Reporting Period)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
                  />
                  <span className="text-[12px] text-[var(--color-text-muted)]">to</span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
              <div className="text-[12px] text-[var(--color-text-muted)]">
                Last updated: <span className="font-semibold text-[var(--color-text-main)]">{lastUpdated}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 bg-[var(--color-bg-surface)]">
                  <button
                    type="button"
                    onClick={() => setActiveView('live')}
                    className="px-2.5 py-1 rounded-md text-[11.5px] font-semibold inline-flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Grid
                  </button>
                  <button
                    type="button"
                    className="px-2.5 py-1 rounded-md text-[11.5px] font-semibold inline-flex items-center gap-1 bg-[#1d4ed8] text-white"
                  >
                    <List className="w-3.5 h-3.5" /> List
                  </button>
                </div>
                <Button size="sm" variant="secondary" icon={<Download className="w-3.5 h-3.5" />} onClick={handleExportList}>
                  Export
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead className="bg-indigo-50/70 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                  <tr>
                    <th className="py-3 px-3 font-bold">Display ID</th>
                    <th className="py-3 px-3 font-bold">Portal Name / Type / User ID</th>
                    <th className="py-3 px-3 font-bold">
                      <span className="inline-flex items-center gap-1">
                        Amount <ArrowUpDown className="w-3 h-3" />
                      </span>
                    </th>
                    <th className="py-3 px-3 font-bold">Converted Amt &amp; Rate</th>
                    {activeView === 'pending-payins' && <th className="py-3 px-3 font-bold">UTR</th>}
                    <th className="py-3 px-3 font-bold">Date &amp; Time of Transaction</th>
                    {activeView === 'pending-payins' && <th className="py-3 px-3 font-bold">Inventory Details</th>}
                    <th className="py-3 px-3 font-bold">Currency &amp; Payment Mode</th>
                    {activeView === 'pending-payouts' && <th className="py-3 px-3 font-bold">Repeated User</th>}
                    <th className="py-3 px-3 font-bold">Review Status</th>
                    <th className="py-3 px-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {pagedRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-[13px] text-[var(--color-text-muted)]">
                        No transactions match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    pagedRows.map((tx) => (
                      <tr
                        key={tx.id}
                        onClick={() => setSelectedTx(tx)}
                        className="hover:bg-[var(--color-hover)] cursor-pointer"
                      >
                        <td className="py-3 px-3 font-bold text-[#1d4ed8]">{tx.displayId}</td>
                        <td className="py-3 px-3">
                          <div className="font-semibold">{tx.portalName} · {tx.type}</div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUserId(tx.userId);
                            }}
                            className="text-[11px] text-[#1d4ed8] hover:underline"
                          >
                            {tx.userId}
                          </button>
                        </td>
                        <td className="py-3 px-3 font-bold tabular-nums">
                          {formatCompactCurrency(tx.amount, tx.currency)}
                        </td>
                        <td className="py-3 px-3 tabular-nums">
                          ₹{tx.convertedAmount.toLocaleString('en-IN')}{' '}
                          <span className="text-[11px] text-[var(--color-text-muted)]">({tx.conversionRate}x)</span>
                        </td>
                        {activeView === 'pending-payins' && (
                          <td className="py-3 px-3 font-mono text-[11.5px]">{tx.utr}</td>
                        )}
                        <td className="py-3 px-3 text-[11.5px]">{formatDateTime(tx.createdAt)}</td>
                        {activeView === 'pending-payins' && (
                          <td className="py-3 px-3 text-[11.5px]">{tx.inventoryDetails || '—'}</td>
                        )}
                        <td className="py-3 px-3">
                          <span className="font-semibold">{tx.currency}</span> · {tx.paymentMode}
                        </td>
                        {activeView === 'pending-payouts' && (
                          <td className="py-3 px-3">
                            <Badge tone={tx.repeatedUser ? 'info' : 'neutral'}>
                              {tx.repeatedUser ? 'Yes' : 'No'}
                            </Badge>
                          </td>
                        )}
                        <td className="py-3 px-3">
                          <Badge tone={statusTone(tx.reviewStatus)}>{tx.reviewStatus}</Badge>
                        </td>
                        <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                          <Button size="xs" variant="secondary" onClick={() => setSelectedTx(tx)}>
                            Inspect
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <PaginationBar
              total={listRows.length}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        </div>
      )}

      <TransactionDetailModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onOpenUser={(uid) => {
          setSelectedTx(null);
          setSelectedUserId(uid);
        }}
      />

      <UserSummaryDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
    </div>
  );
};
