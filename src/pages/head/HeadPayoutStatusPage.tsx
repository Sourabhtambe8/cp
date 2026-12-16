import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, MessageSquare, RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PaginationBar } from '../../components/common/PaginationBar';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { Transaction } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const HeadPayoutStatusPage: React.FC = () => {
  const { transactions, threads, pushToast } = usePartner();
  const navigate = useNavigate();

  const [intervalSec, setIntervalSec] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inspectTx, setInspectTx] = useState<Transaction | null>(null);

  const payouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (t.type !== 'PAYOUT') return false;
      if (statusFilter !== 'All Statuses' && t.reviewStatus !== statusFilter) return false;
      if (
        q &&
        !t.utr.toLowerCase().includes(q) &&
        !t.displayId.toLowerCase().includes(q) &&
        !(t.beneficiaryAccount || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, statusFilter, transactions]);

  const totalAmt = payouts.reduce((s, t) => s + t.amount, 0);
  const pendingOrDispute = payouts.filter((t) => t.reviewStatus !== 'Approved').length;
  const approvedCount = payouts.filter((t) => t.reviewStatus === 'Approved').length;
  const paged = payouts.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Payout Status</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Monitor, search and analyze processed payout transactions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={intervalSec}
              onChange={(e) => setIntervalSec(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
            >
              <option value="">Select interval</option>
              <option value="10">10 sec</option>
              <option value="20">20 sec</option>
              <option value="30">30 sec</option>
              <option value="60">60 sec</option>
            </select>
            <Button
              type="button"
              variant="secondary"
              onClick={() => pushToast({ type: 'info', title: 'Payout Status Refreshed' })}
              className="h-9 w-9 !px-0 rounded-xl shrink-0"
              aria-label="Refresh Payout Status"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* 4 Summary Pills matching step_170_shot_2_head_payout_status.png */}
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] font-semibold">
            Total Transactions <strong className="ml-1">{payouts.length}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-amber-200 bg-amber-50 text-amber-800 text-[12.5px] font-semibold">
            Pending / Dispute <strong className="ml-1">{pendingOrDispute}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 text-[12.5px] font-semibold">
            Approved <strong className="ml-1">{approvedCount}</strong>
          </div>
          <div className="px-3.5 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] font-semibold">
            Total Amount <strong className="ml-1">₹{totalAmt.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Display ID, UTR or account..."
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Under Review">Under Review</option>
            <option value="Pending">Pending</option>
            <option value="Hold">Hold</option>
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
              setStatusFilter('All Statuses');
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] text-[12px] font-semibold hover:bg-[var(--color-hover)]"
          >
            Clear
          </button>
        </div>

        {/* 8-col Table */}
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Transaction Date</th>
                <th className="py-3 px-3">Display ID</th>
                <th className="py-3 px-3">Account / VPA / Wallet</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3 text-right">Exchange Amount</th>
                <th className="py-3 px-3">Transaction ID</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {paged.map((t) => {
                const isHeld = t.reviewStatus === 'Under Review' || t.reviewStatus === 'Hold';
                const linkedThread = threads.find((thr) => thr.transactionId === t.displayId) || threads[0];
                return (
                  <tr key={t.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3 px-3 whitespace-nowrap text-[12px]">{formatDateTime(t.createdAt)}</td>
                    <td className="py-3 px-3 font-bold text-[#1d4ed8]">{t.displayId}</td>
                    <td className="py-3 px-3 text-[12px] text-[var(--color-text-muted)] max-w-[180px] truncate">
                      {t.beneficiaryAccount || 'HDFC0001234 • Vijay'}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">₹ {t.amount.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right tabular-nums">₹ {t.convertedAmount.toFixed(2)}</td>
                    <td className="py-3 px-3 font-mono text-[12px]">{t.utr}</td>
                    <td className="py-3 px-3">
                      <Badge tone={statusTone(t.reviewStatus)}>
                        {isHeld ? 'Under Review by Owner' : t.reviewStatus}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectTx(t)}
                          className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {isHeld ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/head/chat?thread=${linkedThread?.threadCode || ''}`)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1d4ed8] text-white text-[11px] font-bold"
                          >
                            <MessageSquare className="w-3 h-3" /> Chat
                          </button>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                            Claimed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <PaginationBar
            total={payouts.length}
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
