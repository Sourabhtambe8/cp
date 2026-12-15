import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PaginationBar } from '../../components/common/PaginationBar';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { UserSummaryDrawer } from '../../components/modals/UserSummaryDrawer';
import { ReviewStatus, Transaction } from '../../types';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

const ALL_STATUSES: ReviewStatus[] = ['Pending', 'Approved', 'Under Review', 'Hold', 'Rejected', 'Action Required'];

export const FundsReportPage: React.FC = () => {
  const { transactions, portals, updateTransactionStatus, pushToast } = usePartner();

  const [tab, setTab] = useState<'PAYIN' | 'PAYOUT'>('PAYIN');
  const [portalFilter, setPortalFilter] = useState<string>('ALL');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [selectedStatuses, setSelectedStatuses] = useState<ReviewStatus[]>([]);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Auto' | 'Manual'>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const payinCount = transactions.filter((t) => t.type === 'PAYIN').length;
  const payoutCount = transactions.filter((t) => t.type === 'PAYOUT').length;

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        if (t.type !== tab) return false;
        if (portalFilter !== 'ALL' && t.portalName !== portalFilter) return false;
        if (modeFilter !== 'ALL' && t.paymentMode !== modeFilter) return false;
        if (selectedStatuses.length > 0 && !selectedStatuses.includes(t.reviewStatus)) return false;
        if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
        if (fromDate && new Date(t.createdAt) < new Date(fromDate)) return false;
        if (toDate && new Date(t.createdAt) > new Date(`${toDate}T23:59:59`)) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.displayId.toLowerCase().includes(q) ||
            t.utr.toLowerCase().includes(q) ||
            t.userId.toLowerCase().includes(q) ||
            (t.remarks || '').toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [categoryFilter, fromDate, modeFilter, portalFilter, search, selectedStatuses, tab, toDate, transactions]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const toggleStatus = (st: ReviewStatus) => {
    setSelectedStatuses((prev) => (prev.includes(st) ? prev.filter((s) => s !== st) : [...prev, st]));
    setPage(1);
  };

  const handleReset = () => {
    setPortalFilter('ALL');
    setModeFilter('ALL');
    setSelectedStatuses([]);
    setCategoryFilter('All');
    setFromDate('');
    setToDate('');
    setSearch('');
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header matching step_30_shot_4.png */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Manual Fund Management</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Review and action Payin and Payout requests across connected accounts.
          </p>
        </div>
        <Button
          type="button"
          variant="primary"
          icon={<RefreshCw className="w-4 h-4" />}
          onClick={() => pushToast({ type: 'info', title: 'Data Refreshed', description: 'Fund requests synced.' })}
        >
          Refresh Data
        </Button>
      </div>

      {/* Tabs: Payin Funds | Payout Funds */}
      <div role="tablist" aria-label="Fund type" className="flex items-center gap-6 border-b border-[var(--color-border)]">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'PAYIN'}
          onClick={() => {
            setTab('PAYIN');
            setPage(1);
          }}
          className={`pb-2.5 text-[13px] font-bold inline-flex items-center gap-2 border-b-2 transition-colors ${
            tab === 'PAYIN'
              ? 'border-[#1d4ed8] text-[#1d4ed8]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" />
          Payin Funds
          <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold">
            {payinCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'PAYOUT'}
          onClick={() => {
            setTab('PAYOUT');
            setPage(1);
          }}
          className={`pb-2.5 text-[13px] font-bold inline-flex items-center gap-2 border-b-2 transition-colors ${
            tab === 'PAYOUT'
              ? 'border-[#1d4ed8] text-[#1d4ed8]'
              : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          Payout Funds
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
            {payoutCount}
          </span>
        </button>
      </div>

      {/* Filters Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            <Filter className="w-3.5 h-3.5" /> Filters
          </span>
          <Button size="sm" variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleReset}>
            Reset
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Portal</label>
            <select
              value={portalFilter}
              onChange={(e) => {
                setPortalFilter(e.target.value);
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
            <label className="block text-[12px] font-semibold mb-1.5">Transaction Mode</label>
            <select
              value={modeFilter}
              onChange={(e) => {
                setModeFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All modes</option>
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

          <div className="relative">
            <label className="block text-[12px] font-semibold mb-1.5">Review Status</label>
            <button
              type="button"
              onClick={() => setStatusDropdownOpen((o) => !o)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] flex items-center justify-between"
            >
              <span>{selectedStatuses.length === 0 ? 'All statuses' : `${selectedStatuses.length} selected`}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold">
                  {selectedStatuses.length || ALL_STATUSES.length}
                </span>
                <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)]" />
              </span>
            </button>
            {statusDropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-2 z-20 flex flex-col gap-1">
                {ALL_STATUSES.map((st) => (
                  <label
                    key={st}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--color-hover)] text-[12.5px] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(st)}
                      onChange={() => toggleStatus(st)}
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Category</label>
            <div className="grid grid-cols-3 h-10 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-semibold">
              {(['All', 'Auto', 'Manual'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setPage(1);
                  }}
                  className={`rounded-lg transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[var(--color-bg-card)] text-[var(--color-text-main)] shadow-sm'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1.5">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1.5">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            />
          </div>
        </div>
      </div>

      {/* Transactions Region */}
      <section
        aria-label="Transactions report"
        className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden"
      >
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold">Transactions</h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
              {filtered.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
            >
              <option value={10}>10 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
              <option value={200}>200 / page</option>
            </select>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, UTR, user, remarks..."
                className="h-9 pl-9 pr-3 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[var(--color-bg-surface)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="py-3 px-4 font-bold">Display ID / UTR</th>
                <th className="py-3 px-4 font-bold">Portal / User</th>
                <th className="py-3 px-4 font-bold">Mode / Category</th>
                <th className="py-3 px-4 font-bold">Amount</th>
                <th className="py-3 px-4 font-bold">Review Status</th>
                <th className="py-3 px-4 font-bold">Date &amp; Time</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--color-text-muted)]">
                    No {tab.toLowerCase()} fund requests found for current filters.
                  </td>
                </tr>
              ) : (
                paged.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="hover:bg-[var(--color-hover)] cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1d4ed8]">{tx.displayId}</div>
                      <div className="font-mono text-[11px] text-[var(--color-text-muted)]">{tx.utr}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{tx.portalName}</div>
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
                    <td className="py-3 px-4">
                      <div>{tx.paymentMode}</div>
                      <Badge tone={statusTone(tx.category)}>{tx.category}</Badge>
                    </td>
                    <td className="py-3 px-4 font-extrabold tabular-nums">
                      {formatCompactCurrency(tx.amount, tx.currency)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone={statusTone(tx.reviewStatus)} dot>
                        {tx.reviewStatus}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-[11.5px] whitespace-nowrap">{formatDateTime(tx.createdAt)}</td>
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        {tx.reviewStatus !== 'Approved' && tx.reviewStatus !== 'Rejected' && (
                          <Button
                            size="xs"
                            variant="success"
                            onClick={() => updateTransactionStatus(tx.id, 'Approved', 'Approved in Funds Report')}
                          >
                            Approve
                          </Button>
                        )}
                        <Button size="xs" variant="secondary" onClick={() => setSelectedTx(tx)}>
                          Inspect
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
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
        />
      </section>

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
