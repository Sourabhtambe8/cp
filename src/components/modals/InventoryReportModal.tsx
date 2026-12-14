import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge, statusTone } from '../common/Badge';
import { Button } from '../common/Button';
import { usePartner } from '../../services/partnerStore';
import { exportToCsv } from '../../utils/exportCsv';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

interface InventoryReportModalProps {
  open: boolean;
  onClose: () => void;
}

export const InventoryReportModal: React.FC<InventoryReportModalProps> = ({ open, onClose }) => {
  const { inventory, pushToast } = usePartner();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Cooling' | 'Exhausted'>('ALL');

  const filtered = useMemo(
    () =>
      inventory.filter((inv) => {
        if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          inv.inventoryCode.toLowerCase().includes(q) ||
          inv.bankOrProvider.toLowerCase().includes(q) ||
          inv.portalName.toLowerCase().includes(q) ||
          inv.upiIdOrAccount.toLowerCase().includes(q)
        );
      }),
    [inventory, search, statusFilter]
  );

  const handleExport = () => {
    exportToCsv(
      'lazerpay-inventory-report.csv',
      ['Code', 'Provider', 'Account Label', 'Identifier', 'Portal', 'Mode', 'Currency', 'Daily Limit', 'Used Today', 'Available', 'Status'],
      filtered.map((i) => [
        i.inventoryCode,
        i.bankOrProvider,
        i.accountLabel,
        i.upiIdOrAccount,
        i.portalName,
        i.mode,
        i.currency,
        i.dailyLimit,
        i.usedToday,
        i.availableLimit,
        i.status,
      ])
    );
    pushToast({ type: 'success', title: 'Inventory Report Exported' });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Inventory Report & Account Pools"
      subtitle="Live daily limits, collection utilization, and nodal account capacity"
      maxWidthClass="max-w-4xl"
      footer={
        <>
          <Button variant="secondary" icon={<Download className="w-4 h-4" />} onClick={handleExport}>
            Export CSV
          </Button>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory code, bank, portal, or VPA..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
        >
          <option value="ALL">All Status</option>
          <option value="Active">Active</option>
          <option value="Cooling">Cooling</option>
          <option value="Exhausted">Exhausted</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead className="bg-indigo-50/70 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
            <tr>
              <th className="py-2.5 px-3 font-bold">Inventory</th>
              <th className="py-2.5 px-3 font-bold">Portal / Mode</th>
              <th className="py-2.5 px-3 font-bold">Identifier</th>
              <th className="py-2.5 px-3 font-bold">Utilization</th>
              <th className="py-2.5 px-3 font-bold">Available</th>
              <th className="py-2.5 px-3 font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {filtered.map((inv) => {
              const pct = Math.min(100, Math.round((inv.usedToday / inv.dailyLimit) * 100));
              return (
                <tr key={inv.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3 px-3">
                    <div className="font-bold text-[var(--color-text-main)]">{inv.inventoryCode}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">
                      {inv.bankOrProvider} · {inv.accountLabel}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{inv.portalName}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">
                      {inv.mode} ({inv.currency})
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11.5px]">{inv.upiIdOrAccount}</td>
                  <td className="py-3 px-3 min-w-[140px]">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span>{formatCompactCurrency(inv.usedToday, inv.currency)}</span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct > 80 ? 'bg-amber-500' : 'bg-[#1d4ed8]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[10.5px] text-[var(--color-text-muted)] mt-1">
                      Last used {formatDateTime(inv.lastUsedAt)}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-bold tabular-nums">
                    {formatCompactCurrency(inv.availableLimit, inv.currency)}
                  </td>
                  <td className="py-3 px-3">
                    <Badge tone={statusTone(inv.status)}>{inv.status}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Modal>
  );
};
