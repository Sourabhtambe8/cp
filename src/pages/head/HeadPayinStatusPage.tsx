import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, MessageSquare, QrCode, RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PaginationBar } from '../../components/common/PaginationBar';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { Transaction } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const HeadPayinStatusPage: React.FC = () => {
  const { transactions, threads, pushToast } = usePartner();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [flowTab, setFlowTab] = useState<'P2P' | 'P2A'>('P2P');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inspectTx, setInspectTx] = useState<Transaction | null>(null);

  const payins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (t.type !== 'PAYIN') return false;
      if (statusFilter !== 'All' && t.reviewStatus !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (currencyFilter !== 'All' && t.currency !== currencyFilter) return false;
      if (
        q &&
        !t.utr.toLowerCase().includes(q) &&
        !t.displayId.toLowerCase().includes(q) &&
        !(t.inventoryDetails || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, currencyFilter, search, statusFilter, transactions]);

  const totalAmt = payins.reduce((s, t) => s + t.amount, 0);
  const pendingCount = payins.filter((t) => t.reviewStatus === 'Pending').length;
  const completedCount = payins.filter((t) => t.reviewStatus === 'Approved').length;
  const paged = payins.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Payin Status</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Monitor, search and analyze incoming payment transactions
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Payin Feed Synced' })}
            className="h-9 w-9 !px-0 rounded-xl shrink-0"
            aria-label="Refresh Payin Status"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* 4 Summary Pills matching step_170_shot_1_head_payin_status.png */}
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] font-semibold">
            Total Transactions <strong className="ml-1">{payins.length}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-amber-200 bg-amber-50 text-amber-800 text-[12.5px] font-semibold inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Pending <strong className="ml-0.5">{pendingCount}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 text-[12.5px] font-semibold inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Completed <strong className="ml-0.5">{completedCount}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] font-semibold">
            Total Amount <strong className="ml-1">₹{totalAmt.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by UTR / Transaction ID..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <Button type="button" variant="primary" onClick={() => setPage(1)} className="h-10 px-5 rounded-xl">
            Search
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-0.5">
            {(['P2P', 'P2A'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFlowTab(f)}
                className={`px-3 py-1 rounded-lg text-[12px] font-bold ${
                  flowTab === f ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-medium"
          >
            <option value="All">Status: All</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-medium"
          >
            <option value="All">Category: All</option>
            <option value="Auto">Auto</option>
            <option value="Manual">Manual</option>
          </select>
          <select
            value={currencyFilter}
            onChange={(e) => {
              setCurrencyFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-medium"
          >
            <option value="All">Currency: All</option>
            <option value="INR">INR</option>
            <option value="USDT">USDT</option>
          </select>
          <button
            type="button"
            onClick={() => pushToast({ type: 'info', title: 'Filters Applied' })}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-semibold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> More Filters
          </button>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setCategoryFilter('All');
              setCurrencyFilter('All');
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] text-[12px] font-semibold hover:bg-[var(--color-hover)]"
          >
            Clear
          </button>
        </div>

        {/* 9-col Table */}
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Transaction Date</th>
                <th className="py-3 px-3">Display ID</th>
                <th className="py-3 px-3">Account / VPA / Wallet</th>
                <th className="py-3 px-3">Holder</th>
                <th className="py-3 px-3">Transaction ID / UTR</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-center">Actions</th>
                <th className="py-3 px-3 text-center">Thread</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {paged.map((t) => {
                const linkedThread = threads.find((thr) => thr.transactionId === t.displayId) || threads[0];
                return (
                  <tr key={t.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3 px-3 whitespace-nowrap text-[12px]">{formatDateTime(t.createdAt)}</td>
                    <td className="py-3 px-3 font-bold text-[#1d4ed8]">{t.displayId}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                          <QrCode className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <div className="font-semibold text-[12.5px]">{t.inventoryDetails || 'test1@ptyes'}</div>
                          <div className="text-[11px] text-[var(--color-text-muted)]">{t.paymentMode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[var(--color-text-muted)]">{t.userId}</td>
                    <td className="py-3 px-3 font-mono text-[12px]">{t.utr}</td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">₹{t.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <Badge tone={statusTone(t.reviewStatus)}>{t.reviewStatus}</Badge>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setInspectTx(t)}
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                        title="View Transaction Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => navigate(`/head/chat?thread=${linkedThread?.threadCode || ''}`)}
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[#1d4ed8]"
                        title="Open Thread"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <PaginationBar
            total={payins.length}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>

      <TransactionDetailModal transaction={inspectTx} onClose={() => setInspectTx(null)} />
    </div>
  );
};
