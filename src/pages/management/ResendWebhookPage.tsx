import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { PaginationBar } from '../../components/common/PaginationBar';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { UserSummaryDrawer } from '../../components/modals/UserSummaryDrawer';
import { Transaction } from '../../types';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

export const ResendWebhookPage: React.FC = () => {
  const { transactions, webhooks, portals, resendWebhook } = usePartner();

  const [tab, setTab] = useState<'PAYIN' | 'PAYOUT'>('PAYIN');
  const [selectedPortal, setSelectedPortal] = useState<string>('ALL');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);
  const [webhookFilter, setWebhookFilter] = useState<string>('ALL');
  const [reviewFilter, setReviewFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const tabTransactions = useMemo(
    () => transactions.filter((t) => t.type === tab),
    [tab, transactions]
  );

  const kpis = useMemo(
    () => ({
      total: tabTransactions.length,
      pending: tabTransactions.filter((t) => t.reviewStatus === 'Pending' || t.reviewStatus === 'Action Required').length,
      approved: tabTransactions.filter((t) => t.reviewStatus === 'Approved').length,
    }),
    [tabTransactions]
  );

  const filtered = useMemo(
    () =>
      tabTransactions.filter((t) => {
        if (selectedPortal !== 'ALL' && t.portalName !== selectedPortal) return false;
        if (webhookFilter !== 'ALL' && t.webhookStatus !== webhookFilter) return false;
        if (reviewFilter !== 'ALL' && t.reviewStatus !== reviewFilter) return false;
        if (fromDate && new Date(t.createdAt) < new Date(fromDate)) return false;
        if (toDate && new Date(t.createdAt) > new Date(`${toDate}T23:59:59`)) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.displayId.toLowerCase().includes(q) ||
            t.utr.toLowerCase().includes(q) ||
            t.userId.toLowerCase().includes(q) ||
            t.portalDomain.toLowerCase().includes(q) ||
            String(t.amount).includes(q)
          );
        }
        return true;
      }),
    [fromDate, reviewFilter, search, selectedPortal, tabTransactions, toDate, webhookFilter]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const handleReset = () => {
    setSelectedPortal('ALL');
    setFromDate('');
    setToDate('');
    setSearch('');
    setWebhookFilter('ALL');
    setReviewFilter('ALL');
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Transactions</h1>
        <div className="mt-3 inline-flex rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] p-1 shadow-sm">
          <button
            type="button"
            onClick={() => {
              setTab('PAYIN');
              setPage(1);
            }}
            className={`px-6 py-2 rounded-lg text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors ${
              tab === 'PAYIN'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" /> Payin
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('PAYOUT');
              setPage(1);
            }}
            className={`px-6 py-2 rounded-lg text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors ${
              tab === 'PAYOUT'
                ? 'bg-[#1d4ed8] text-white shadow-sm'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <ArrowUp className="w-3.5 h-3.5" /> Payout
          </button>
        </div>
      </div>

      {/* 3 KPI Cards matching step_30_shot_1.png */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] text-[var(--color-text-muted)] font-medium">Total Transactions</div>
              <div className="text-[22px] font-extrabold tabular-nums">{kpis.total}</div>
            </div>
          </div>
          <Badge tone="success">Transactions</Badge>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] text-[var(--color-text-muted)] font-medium">Pending Review</div>
              <div className="text-[22px] font-extrabold tabular-nums">{kpis.pending}</div>
            </div>
          </div>
          <Badge tone="warning">Requires action</Badge>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] text-[var(--color-text-muted)] font-medium">Approved</div>
              <div className="text-[22px] font-extrabold tabular-nums">{kpis.approved}</div>
            </div>
          </div>
          <Badge tone="success">Settled</Badge>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[14px] font-bold">{tab === 'PAYIN' ? 'Payin Filters' : 'Payout Filters'}</h2>
          <Button size="sm" variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleReset}>
            Reset
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Portal</label>
            <select
              value={selectedPortal}
              onChange={(e) => {
                setSelectedPortal(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All portals</option>
              {portals.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            />
          </div>
        </div>
      </div>

      {/* Transaction Ledger Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold">Transaction Ledger</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="text-[var(--color-text-muted)]">Auto Refresh :</span>
              <select
                value={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
              >
                <option value="">Select interval</option>
                <option value="10">10 sec</option>
                <option value="20">20 sec</option>
                <option value="30">30 sec</option>
                <option value="60">60 sec</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by ID, user, amount..."
                className="h-9 pl-9 pr-3 w-56 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>

            <Button
              size="sm"
              variant="secondary"
              icon={<Filter className="w-3.5 h-3.5" />}
              onClick={() => setShowAdvancedFilters((s) => !s)}
            >
              Filters
            </Button>
          </div>
        </div>

        {showAdvancedFilters && (
          <div className="px-4 py-3 bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] flex flex-wrap items-center gap-4 text-[12px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Webhook Status:</span>
              <select
                value={webhookFilter}
                onChange={(e) => setWebhookFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              >
                <option value="ALL">All</option>
                <option value="Delivered">Delivered</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Review Status:</span>
              <select
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              >
                <option value="ALL">All</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Action Required">Action Required</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-indigo-50/70 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
              <tr>
                <th className="py-3 px-3 font-bold">Display ID</th>
                <th className="py-3 px-3 font-bold">UTR</th>
                <th className="py-3 px-3 font-bold">Portal Domain / User ID</th>
                <th className="py-3 px-3 font-bold">Amount / Currency</th>
                <th className="py-3 px-3 font-bold">{tab === 'PAYIN' ? 'Payin Type' : 'Payout Type'}</th>
                <th className="py-3 px-3 font-bold">Webhook Status</th>
                <th className="py-3 px-3 font-bold">Review Status</th>
                <th className="py-3 px-3 font-bold">Date/Time</th>
                <th className="py-3 px-3 font-bold">Action</th>
              </tr>
            </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {paged.length === 0 ? (
                    <tr>
                      <td colSpan={9}>
                        <EmptyState
                          icon={<FileSpreadsheet className="w-6 h-6" />}
                          title="No records found"
                          description="There are no transactions available for this view."
                        />
                      </td>
                    </tr>
                  ) : (
                    paged.map((tx) => {
                      const wh = webhooks.find((w) => w.transactionId === tx.id);
                      return (
                        <tr
                          key={tx.id}
                          onClick={() => setSelectedTx(tx)}
                          className="hover:bg-[var(--color-hover)] cursor-pointer"
                        >
                          <td className="py-3 px-3 font-bold text-[#1d4ed8]">{tx.displayId}</td>
                          <td className="py-3 px-3 font-mono text-[11.5px]">{tx.utr}</td>
                          <td className="py-3 px-3">
                            <div className="font-semibold">{tx.portalDomain}</div>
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
                            {formatCompactCurrency(tx.amount, tx.currency)}{' '}
                            <span className="text-[11px] font-normal text-[var(--color-text-muted)]">{tx.currency}</span>
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone={statusTone(tx.category)}>{tx.paymentMode} · {tx.category}</Badge>
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone={statusTone(tx.webhookStatus)} dot>
                              {tx.webhookStatus}
                            </Badge>
                            {wh && (
                              <div className="text-[10.5px] font-mono text-[var(--color-text-muted)] mt-0.5">
                                HTTP {wh.httpStatus || '—'} · {wh.attempts} try
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <Badge tone={statusTone(tx.reviewStatus)}>{tx.reviewStatus}</Badge>
                          </td>
                          <td className="py-3 px-3 text-[11.5px] whitespace-nowrap">{formatDateTime(tx.createdAt)}</td>
                          <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                            <Button
                              size="xs"
                              variant={tx.webhookStatus === 'Failed' ? 'primary' : 'secondary'}
                              icon={tx.webhookStatus === 'Failed' ? <Send className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
                              onClick={() => resendWebhook(tx.id)}
                            >
                              Resend
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="transactions"
        />
      </div>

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
