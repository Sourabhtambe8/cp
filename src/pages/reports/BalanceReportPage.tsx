import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  Download,
  Filter,
  Package,
  RotateCcw,
  Search,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { InventoryReportModal } from '../../components/modals/InventoryReportModal';
import { BalanceLedgerEntry } from '../../types';
import { exportToCsv } from '../../utils/exportCsv';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

type SortKey = 'transactionDate' | 'transactionType' | 'opening' | 'credit' | 'debit' | 'closing';

export const BalanceReportPage: React.FC = () => {
  const { ledger, portals, pushToast } = usePartner();

  const [txType, setTxType] = useState('ALL');
  const [amountType, setAmountType] = useState('ALL');
  const [portalFilter, setPortalFilter] = useState('ALL');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [datePreset, setDatePreset] = useState<'Custom' | 'Month' | 'Year'>('Custom');
  const [fromDate, setFromDate] = useState('2026-11-20');
  const [toDate, setToDate] = useState('2026-12-15');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('transactionDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<BalanceLedgerEntry | null>(null);

  const applyPreset = (preset: 'Custom' | 'Month' | 'Year') => {
    setDatePreset(preset);
    if (preset === 'Month') {
      setFromDate('2026-11-14');
      setToDate('2026-12-14');
    } else if (preset === 'Year') {
      setFromDate('2026-01-01');
      setToDate('2026-12-31');
    }
  };

  const filtered = useMemo(() => {
    const list = ledger.filter((row) => {
      if (txType !== 'ALL' && row.transactionType !== txType) return false;
      if (amountType !== 'ALL' && row.amountType !== amountType) return false;
      if (portalFilter !== 'ALL' && row.portalName !== portalFilter) return false;
      if (currencyFilter !== 'ALL' && row.currency !== currencyFilter) return false;
      if (methodFilter !== 'ALL' && row.paymentMethod !== methodFilter) return false;
      if (fromDate && new Date(row.transactionDate) < new Date(fromDate)) return false;
      if (toDate && new Date(row.transactionDate) > new Date(`${toDate}T23:59:59`)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          row.referenceId.toLowerCase().includes(q) ||
          row.portalName.toLowerCase().includes(q) ||
          row.remarks.toLowerCase().includes(q) ||
          row.transactionType.toLowerCase().includes(q)
        );
      }
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'transactionDate') {
        cmp = new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
      } else if (sortKey === 'transactionType') {
        cmp = a.transactionType.localeCompare(b.transactionType);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [amountType, currencyFilter, fromDate, ledger, methodFilter, portalFilter, search, sortAsc, sortKey, toDate, txType]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleReset = () => {
    setTxType('ALL');
    setAmountType('ALL');
    setPortalFilter('ALL');
    setCurrencyFilter('ALL');
    setMethodFilter('ALL');
    setDatePreset('Custom');
    setFromDate('2026-11-20');
    setToDate('2026-12-15');
    setSearch('');
    setPage(1);
  };

  const handleDownloadCsv = () => {
    setDownloadMenuOpen(false);
    exportToCsv(
      'lazerpay-balance-report.csv',
      ['Sr No', 'Transaction Date', 'Transaction Type', 'Portal', 'Method', 'Opening', 'Credit', 'Debit', 'Closing', 'Reference'],
      filtered.map((r) => [
        r.srNo,
        formatDateTime(r.transactionDate),
        r.transactionType,
        r.portalName,
        r.paymentMethod,
        r.opening,
        r.credit,
        r.debit,
        r.closing,
        r.referenceId,
      ])
    );
    pushToast({ type: 'success', title: 'CSV Report Downloaded' });
  };

  const handleDownloadJson = () => {
    setDownloadMenuOpen(false);
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lazerpay-balance-report.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ type: 'success', title: 'JSON Report Downloaded' });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header matching step_30_shot_5.png */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Balance Report</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Filter, review and export portal-wise settlement activity.
          </p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold">Filters</h2>
              <p className="text-[11.5px] text-[var(--color-text-muted)]">
                Configure filters to generate the balance report
              </p>
            </div>
          </div>
          <span className="text-[11.5px] font-semibold text-[#1d4ed8]">• Report filters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1.5">
              Transaction Type
            </label>
            <select
              value={txType}
              onChange={(e) => setTxType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All</option>
              <option value="Payin Credit">Payin Credit</option>
              <option value="Payout Debit">Payout Debit</option>
              <option value="Royalty Credit">Royalty Credit</option>
              <option value="Settlement">Settlement</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1.5">
              Amount Type
            </label>
            <select
              value={amountType}
              onChange={(e) => setAmountType(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All</option>
              <option value="Credit">Credit</option>
              <option value="Debit">Debit</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1.5">
              Portal
            </label>
            <select
              value={portalFilter}
              onChange={(e) => setPortalFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All</option>
              {portals.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1.5">
              Currency
            </label>
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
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
            <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1.5">
              Payment Method
            </label>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
            >
              <option value="ALL">All</option>
              <option value="UPI">UPI</option>
              <option value="IMPS">IMPS</option>
              <option value="NEFT">NEFT</option>
              <option value="RTGS">RTGS</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="AANI">AANI</option>
              <option value="Crypto TRC20">Crypto TRC20</option>
            </select>
          </div>
        </div>

        {/* Date Range section */}
        <div className="mt-5 pt-4 border-t border-[var(--color-border)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <div className="text-[11.5px] font-bold uppercase text-[var(--color-text-main)]">Date Range</div>
              <div className="text-[11.5px] text-[var(--color-text-muted)]">Select the reporting period</div>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--color-border)] p-0.5 bg-[var(--color-bg-surface)] text-[12px] font-semibold">
              {(['Custom', 'Month', 'Year'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-1 rounded-lg ${
                    datePreset === preset
                      ? 'bg-[var(--color-bg-card)] text-[#1d4ed8] shadow-sm font-bold'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">From</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setDatePreset('Custom');
                  setFromDate(e.target.value);
                }}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">To</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setDatePreset('Custom');
                  setToDate(e.target.value);
                }}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions Row */}
        <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 relative">
            <Button
              type="button"
              variant="secondary"
              icon={<Package className="w-4 h-4" />}
              onClick={() => setInventoryModalOpen(true)}
            >
              Show Inventory Report
            </Button>

            <div className="relative">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDownloadMenuOpen((o) => !o)}
              >
                <Download className="w-4 h-4" />
                <span>Download Report</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </Button>
              {downloadMenuOpen && (
                <div className="absolute left-0 mt-1 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1 z-20">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-[12px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    Export CSV (.csv)
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-[12px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    Export JSON (.json)
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button type="button" variant="secondary" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleReset}>
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              icon={<Search className="w-3.5 h-3.5" />}
              onClick={() => {
                setPage(1);
                pushToast({ type: 'info', title: 'Balance Report Updated', description: `${filtered.length} entries found.` });
              }}
            >
              Search
            </Button>
          </div>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold">Transactions</h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold">
                {filtered.length}
              </span>
            </div>
            <p className="text-[11.5px] text-[var(--color-text-muted)]">
              Balance activity based on selected filters
            </p>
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
              placeholder="Search transaction details..."
              className="h-9 pl-9 pr-3 w-64 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[var(--color-bg-surface)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="py-3 px-4 font-bold">Sr No</th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('transactionDate')}>
                  <span className="inline-flex items-center gap-1">
                    Transaction Date <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('transactionType')}>
                  <span className="inline-flex items-center gap-1">
                    Transaction Type <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('opening')}>
                  <span className="inline-flex items-center gap-1">
                    Opening <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('credit')}>
                  <span className="inline-flex items-center gap-1">
                    Credit <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('debit')}>
                  <span className="inline-flex items-center gap-1">
                    Debit <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-4 font-bold cursor-pointer" onClick={() => toggleSort('closing')}>
                  <span className="inline-flex items-center gap-1">
                    Closing <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--color-text-muted)]">
                    No balance activity matches your selected filters.
                  </td>
                </tr>
              ) : (
                paged.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedEntry(row)}
                    className="hover:bg-[var(--color-hover)] cursor-pointer"
                  >
                    <td className="py-3 px-4 font-semibold">{row.srNo}</td>
                    <td className="py-3 px-4 text-[11.5px] whitespace-nowrap">
                      {formatDateTime(row.transactionDate)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge tone={statusTone(row.amountType)}>{row.transactionType}</Badge>
                      <div className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                        {row.portalName} · {row.referenceId}
                      </div>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{formatCompactCurrency(row.opening, row.currency)}</td>
                    <td className="py-3 px-4 tabular-nums font-bold text-emerald-600">
                      {row.credit > 0 ? `+${formatCompactCurrency(row.credit, row.currency)}` : '—'}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-bold text-rose-600">
                      {row.debit > 0 ? `-${formatCompactCurrency(row.debit, row.currency)}` : '—'}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-extrabold">
                      {formatCompactCurrency(row.closing, row.currency)}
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
          itemLabel="entries"
        />
      </div>

      <InventoryReportModal open={inventoryModalOpen} onClose={() => setInventoryModalOpen(false)} />

      <Modal
        open={!!selectedEntry}
        onClose={() => setSelectedEntry(null)}
        title={`Ledger Entry ${selectedEntry?.referenceId || ''}`}
        subtitle={selectedEntry ? formatDateTime(selectedEntry.transactionDate) : ''}
      >
        {selectedEntry && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex justify-between p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
              <span className="text-[var(--color-text-muted)]">Portal &amp; Method</span>
              <span className="font-bold">
                {selectedEntry.portalName} · {selectedEntry.paymentMethod}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Opening Balance</div>
                <div className="font-bold tabular-nums">{formatCompactCurrency(selectedEntry.opening, selectedEntry.currency)}</div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Closing Balance</div>
                <div className="font-extrabold tabular-nums">{formatCompactCurrency(selectedEntry.closing, selectedEntry.currency)}</div>
              </div>
            </div>
            <p className="text-[12.5px] text-[var(--color-text-body)]">{selectedEntry.remarks}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
