import React, { useMemo, useState } from 'react';
import { Download, Filter, RefreshCw, Search } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PaginationBar } from '../../components/common/PaginationBar';
import { exportToCsv } from '../../utils/exportCsv';
import { formatDateTime } from '../../utils/formatters';

export const SharedPayinPayoutReportPage: React.FC = () => {
  const { activeRole, transactions, pushToast } = usePartner();

  const [entityType, setEntityType] = useState(activeRole === 'head' ? 'Head' : 'Chief');
  const [txType, setTxType] = useState<'ALL' | 'PAYIN' | 'PAYOUT'>('ALL');
  const [reviewFilter, setReviewFilter] = useState('ALL');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [dateRangeMode, setDateRangeMode] = useState<'Custom' | 'Month' | 'Year'>('Custom');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (txType !== 'ALL' && t.type !== txType) return false;
      if (reviewFilter !== 'ALL' && t.reviewStatus !== reviewFilter) return false;
      if (currencyFilter !== 'ALL' && t.currency !== currencyFilter) return false;
      if (modeFilter !== 'ALL' && t.paymentMode !== modeFilter) return false;
      if (fromDate && new Date(t.createdAt) < new Date(fromDate)) return false;
      if (toDate && new Date(t.createdAt) > new Date(`${toDate}T23:59:59`)) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !t.displayId.toLowerCase().includes(q) &&
        !t.utr.toLowerCase().includes(q) &&
        !t.userId.toLowerCase().includes(q) &&
        !(t.remarks || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [currencyFilter, fromDate, modeFilter, reviewFilter, search, toDate, transactions, txType]);

  const paged = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const handleReset = () => {
    setTxType('ALL');
    setReviewFilter('ALL');
    setCurrencyFilter('ALL');
    setModeFilter('ALL');
    setFromDate('');
    setToDate('');
    setSearch('');
    setPage(1);
  };

  const handleDownload = () => {
    exportToCsv(
      `lazerpay-${activeRole}-payin-payout-report.csv`,
      ['Sr No', 'Username', 'Date & Time', 'Display ID', 'UTR / Ref No', 'Currency / Mode', 'A/C / VPA', 'Amount', 'Review Status'],
      filtered.map((t, idx) => [
        idx + 1,
        t.userId,
        formatDateTime(t.createdAt),
        t.displayId,
        t.utr,
        `${t.currency} / ${t.paymentMode}`,
        t.beneficiaryAccount || t.inventoryDetails || '—',
        t.amount,
        t.reviewStatus,
      ])
    );
    pushToast({ type: 'success', title: 'Report Downloaded', description: `${filtered.length} transactions exported.` });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Payin / Payout Report</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Filter, review and export payin &amp; payout transaction activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" onClick={handleDownload} className="h-9 px-3 rounded-xl">
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset} className="h-9 px-3 rounded-xl">
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => pushToast({ type: 'success', title: 'Report Refreshed', description: `${filtered.length} matching records.` })}
              className="h-9 px-3.5 rounded-xl"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Report</span>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 mb-5">
          <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-3">
            <Filter className="w-3.5 h-3.5 text-[#1d4ed8]" />
            <span>Filters</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Entity Type</label>
              <select
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="Chief">Chief</option>
                <option value="Head">Head</option>
                <option value="Manager">Manager</option>
                <option value="Branch">Branch</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Transaction Type</label>
              <select
                value={txType}
                onChange={(e) => {
                  setTxType(e.target.value as 'ALL' | 'PAYIN' | 'PAYOUT');
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="ALL">All selected</option>
                <option value="PAYIN">Payin</option>
                <option value="PAYOUT">Payout</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Review Status</label>
              <select
                value={reviewFilter}
                onChange={(e) => {
                  setReviewFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="ALL">All selected</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Hold">Hold</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Currency</label>
              <select
                value={currencyFilter}
                onChange={(e) => {
                  setCurrencyFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="ALL">All selected</option>
                <option value="INR">INR</option>
                <option value="USDT">USDT</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Transaction Mode</label>
              <select
                value={modeFilter}
                onChange={(e) => {
                  setModeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="ALL">All selected</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="IMPS">IMPS</option>
                <option value="NEFT">NEFT</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Date Range</label>
              <div className="inline-flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-0.5 h-9">
                {(['Custom', 'Month', 'Year'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDateRangeMode(m)}
                    className={`flex-1 rounded-md text-[11.5px] font-semibold ${
                      dateRangeMode === m ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">From</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">To</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              />
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-[var(--color-text-main)]">
              Transactions <span className="text-[#1d4ed8]">{filtered.length}</span>
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
            >
              {[10, 20, 50].map((s) => (
                <option key={s} value={s}>{s} / page</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, UTR, user, remarks..."
              className="h-9 pl-8 pr-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] w-64"
            />
          </div>
        </div>

        {/* 9-col Table matching step_154_shot_2 & step_170_shot_4 */}
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Sr No</th>
                <th className="py-3 px-3">Username</th>
                <th className="py-3 px-3">Date &amp; Time</th>
                <th className="py-3 px-3">Display ID</th>
                <th className="py-3 px-3">UTR / Ref No</th>
                <th className="py-3 px-3">Currency / Mode</th>
                <th className="py-3 px-3">A/C / VPA</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3">Review Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[12.5px]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[var(--color-text-muted)]">
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                paged.map((t, i) => (
                  <tr key={t.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-2.5 px-3 font-semibold">{(page - 1) * pageSize + i + 1}</td>
                    <td className="py-2.5 px-3 font-medium">{t.userId}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
                    <td className="py-2.5 px-3 font-bold text-[#1d4ed8]">{t.displayId}</td>
                    <td className="py-2.5 px-3 font-mono text-[11.5px]">{t.utr}</td>
                    <td className="py-2.5 px-3">{t.currency} / {t.paymentMode}</td>
                    <td className="py-2.5 px-3 text-[var(--color-text-muted)] max-w-[180px] truncate">
                      {t.beneficiaryAccount || t.inventoryDetails || 'test1@ptyes'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold tabular-nums">
                      ₹{t.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge tone={statusTone(t.reviewStatus)}>{t.reviewStatus}</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4">
          <PaginationBar
            total={filtered.length}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </div>
      </div>
    </div>
  );
};
