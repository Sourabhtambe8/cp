import React, { useMemo, useState } from 'react';
import { Download, Filter, Landmark, RefreshCw, Search } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { InventoryReportModal } from '../../components/modals/InventoryReportModal';
import { exportToCsv } from '../../utils/exportCsv';
import { formatDateTime } from '../../utils/formatters';

export const SharedBalanceReportPage: React.FC = () => {
  const { activeRole, activeAccount, ledger, headInventory, pushToast } = usePartner();

  const [entityType, setEntityType] = useState<string>(activeRole === 'head' ? 'Head' : 'Chief');
  const [txTypeFilter, setTxTypeFilter] = useState('All');
  const [amountTypeFilter, setAmountTypeFilter] = useState('All');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [selectedInventory, setSelectedInventory] = useState('All');
  const [dateRangeMode, setDateRangeMode] = useState<'Custom' | 'Month' | 'Year'>('Custom');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return ledger.filter((row) => {
      if (txTypeFilter !== 'All' && row.transactionType !== txTypeFilter) return false;
      if (amountTypeFilter !== 'All' && row.amountType !== amountTypeFilter) return false;
      if (currencyFilter !== 'All' && row.currency !== currencyFilter) return false;
      if (methodFilter !== 'All' && row.paymentMethod !== methodFilter) return false;
      if (fromDate && new Date(row.transactionDate) < new Date(fromDate)) return false;
      if (toDate && new Date(row.transactionDate) > new Date(`${toDate}T23:59:59`)) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !row.transactionType.toLowerCase().includes(q) &&
        !row.referenceId.toLowerCase().includes(q) &&
        !row.remarks.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [amountTypeFilter, currencyFilter, fromDate, ledger, methodFilter, search, toDate, txTypeFilter]);

  const handleReset = () => {
    setTxTypeFilter('All');
    setAmountTypeFilter('All');
    setCurrencyFilter('All');
    setMethodFilter('All');
    setSelectedInventory('All');
    setFromDate('');
    setToDate('');
    setSearch('');
  };

  const handleDownload = () => {
    exportToCsv(
      `lazerpay-${activeRole}-balance-report.csv`,
      ['Sr No', 'Transaction Date', 'Transaction Type', 'Opening', 'Credit', 'Debit', 'Closing'],
      filtered.map((r, i) => [
        i + 1,
        formatDateTime(r.transactionDate),
        r.transactionType,
        r.opening,
        r.credit,
        r.debit,
        r.closing,
      ])
    );
    pushToast({ type: 'success', title: 'Report Downloaded', description: `${filtered.length} ledger rows exported.` });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Balance Report</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Filter, review and export portal-wise settlement activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" onClick={() => setInventoryModalOpen(true)} className="h-9 px-3 rounded-xl">
              Show Inventory Report
            </Button>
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
              onClick={() => pushToast({ type: 'success', title: 'Report Generated', description: `${filtered.length} rows ready.` })}
              className="h-9 px-3.5 rounded-xl"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Report</span>
            </Button>
          </div>
        </div>

        {/* Filters Grid matching step_154_shot_1 & step_170_shot_3 */}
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
                <option value="Chief">chief</option>
                <option value="Head">head</option>
                <option value="Manager">manager</option>
                <option value="Branch">branch</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Transaction Type</label>
              <select
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="All">All</option>
                <option value="Payin Credit">Payin Credit</option>
                <option value="Payout Debit">Payout Debit</option>
                <option value="Royalty Credit">Royalty Credit</option>
                <option value="Settlement">Settlement</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Amount Type</label>
              <select
                value={amountTypeFilter}
                onChange={(e) => setAmountTypeFilter(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="All">All</option>
                <option value="Credit">Credit</option>
                <option value="Debit">Debit</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Currency</label>
              <select
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="All">All</option>
                <option value="INR">INR</option>
                <option value="USDT">USDT</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Payment Method</label>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              >
                <option value="All">All</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="IMPS">IMPS</option>
                <option value="NEFT">NEFT</option>
              </select>
            </div>
            {activeRole === 'head' && (
              <div>
                <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Inventory</label>
                <select
                  value={selectedInventory}
                  onChange={(e) => setSelectedInventory(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                >
                  <option value="All">Select Inventory</option>
                  {headInventory.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.inventoryCode} · {inv.accountOrVpa}
                    </option>
                  ))}
                </select>
              </div>
            )}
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

        {/* Balance Summary Card */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-[var(--color-text-main)]">
              <Landmark className="w-4 h-4 text-[#1d4ed8]" />
              <span>{activeAccount.roleLabel} · Self · Live balance</span>
            </div>
            <span className="text-[11px] text-[var(--color-text-muted)]">not affected by filters</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Opening Balance', val: activeAccount.totalLimit },
              { label: 'Closing Balance', val: activeAccount.metrics.balance },
              { label: 'Total Pay In', val: activeAccount.metrics.payin },
              { label: 'Total Pay Out', val: activeAccount.metrics.payout },
              { label: 'Reward', val: activeAccount.metrics.royalty },
              { label: 'Cash Balance', val: activeAccount.availableLimit },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3">
                <div className="text-[10.5px] font-semibold text-[var(--color-text-muted)]">{item.label}</div>
                <div className="text-[15px] font-bold text-[var(--color-text-main)] tabular-nums mt-1">
                  ₹{item.val.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Table Toolbar + Ledger Table */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="text-[13px] font-bold text-[var(--color-text-main)]">
            Ledger Entries ({filtered.length})
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference or type..."
              className="h-9 pl-8 pr-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Sr No</th>
                <th className="py-3 px-3">Transaction Date</th>
                <th className="py-3 px-3">Transaction Type</th>
                <th className="py-3 px-3 text-right">Opening</th>
                <th className="py-3 px-3 text-right">Credit</th>
                <th className="py-3 px-3 text-right">Debit</th>
                <th className="py-3 px-3 text-right">Closing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[12.5px]">
              {filtered.slice(0, 15).map((r, idx) => (
                <tr key={r.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-2.5 px-3 font-semibold">{idx + 1}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{formatDateTime(r.transactionDate)}</td>
                  <td className="py-2.5 px-3 font-medium">{r.transactionType}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">₹{r.opening.toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-600 font-semibold tabular-nums">
                    {r.credit > 0 ? `+₹${r.credit.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right text-rose-600 font-semibold tabular-nums">
                    {r.debit > 0 ? `-₹${r.debit.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">₹{r.closing.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InventoryReportModal open={inventoryModalOpen} onClose={() => setInventoryModalOpen(false)} />
    </div>
  );
};
