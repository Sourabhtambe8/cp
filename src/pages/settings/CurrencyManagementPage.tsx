import React, { useState } from 'react';
import { Coins, Edit3 } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { CurrencyAllotment } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const CurrencyManagementPage: React.FC = () => {
  const { currencies, toggleCurrencyEnabled, updateCurrencyLimits } = usePartner();
  const [editing, setEditing] = useState<CurrencyAllotment | null>(null);
  const [minAmt, setMinAmt] = useState('');
  const [maxAmt, setMaxAmt] = useState('');
  const [dailyCap, setDailyCap] = useState('');

  const openEdit = (cur: CurrencyAllotment) => {
    setEditing(cur);
    setMinAmt(String(cur.minAmount));
    setMaxAmt(String(cur.maxAmount));
    setDailyCap(String(cur.dailyCap));
  };

  const handleSave = () => {
    if (!editing) return;
    updateCurrencyLimits(
      editing.id,
      Math.max(1, Number(minAmt) || 1),
      Math.max(Number(minAmt) || 1, Number(maxAmt) || 10000),
      Math.max(Number(maxAmt) || 10000, Number(dailyCap) || 100000)
    );
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-[#1d4ed8] text-white flex items-center justify-center">
          <Coins className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] font-bold">Currency Management</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Configure allotted settlement currencies, supported payment modes, fees, and transaction thresholds.
          </p>
        </div>
      </div>

      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-indigo-50/70 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
              <tr>
                <th className="py-3 px-4 font-bold">Currency</th>
                <th className="py-3 px-4 font-bold">Supported Modes</th>
                <th className="py-3 px-4 font-bold">Min / Max Limit</th>
                <th className="py-3 px-4 font-bold">Daily Cap</th>
                <th className="py-3 px-4 font-bold">Payin / Payout Fee</th>
                <th className="py-3 px-4 font-bold">FX Rate (INR)</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {currencies.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3.5 px-4">
                    <div className="font-extrabold text-[14px]">
                      {c.currency} ({c.symbol})
                    </div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">{c.currencyName}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {c.supportedModes.map((m) => (
                        <Badge key={m} tone="info">
                          {m}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 tabular-nums font-semibold">
                    {c.symbol}
                    {c.minAmount.toLocaleString()} – {c.symbol}
                    {c.maxAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 tabular-nums font-bold">
                    {c.symbol}
                    {c.dailyCap.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="text-emerald-600 font-bold">{c.payinFeePct}%</span> /{' '}
                    <span className="text-rose-600 font-bold">{c.payoutFeePct}%</span>
                  </td>
                  <td className="py-3.5 px-4 tabular-nums">
                    {c.exchangeRateToInr}x
                    <div className="text-[10.5px] text-[var(--color-text-muted)]">
                      Updated {formatDateTime(c.updatedAt)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge tone={c.enabled ? 'success' : 'neutral'} dot>
                      {c.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button size="xs" variant="secondary" icon={<Edit3 className="w-3.5 h-3.5" />} onClick={() => openEdit(c)}>
                        Limits
                      </Button>
                      <Button
                        size="xs"
                        variant={c.enabled ? 'danger' : 'success'}
                        onClick={() => toggleCurrencyEnabled(c.id)}
                      >
                        {c.enabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.currency ?? ''} Limits`}
        subtitle="Update per-transaction and daily allotment caps"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save Limits
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-[13px]">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Minimum Amount</label>
            <input
              type="number"
              value={minAmt}
              onChange={(e) => setMinAmt(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Maximum Single Transaction Amount</label>
            <input
              type="number"
              value={maxAmt}
              onChange={(e) => setMaxAmt(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Daily Volume Cap</label>
            <input
              type="number"
              value={dailyCap}
              onChange={(e) => setDailyCap(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
