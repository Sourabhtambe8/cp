import React, { useMemo, useState } from 'react';
import { Plus, UserPlus } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const ChiefAddAffiliatePage: React.FC = () => {
  const { chiefHeads, affiliates, addAffiliate, pushToast } = usePartner();

  const [name, setName] = useState('');
  const [headId, setHeadId] = useState(chiefHeads[0]?.id || '');
  const [quantity, setQuantity] = useState('1');
  const [limitAmount, setLimitAmount] = useState('');
  const [p2pEnabled, setP2pEnabled] = useState(true);
  const [p2aEnabled, setP2aEnabled] = useState(false);

  const [p2pPayin, setP2pPayin] = useState('0');
  const [p2pPayout, setP2pPayout] = useState('0');
  const [p2pFtt, setP2pFtt] = useState('0');
  const [p2aPayin, setP2aPayin] = useState('0');
  const [p2aPayout, setP2aPayout] = useState('0');
  const [p2aFtt, setP2aFtt] = useState('0');

  const [filterHeadId, setFilterHeadId] = useState('ALL');

  const visibleAffiliates = useMemo(
    () => (filterHeadId === 'ALL' ? affiliates : affiliates.filter((a) => a.headId === filterHeadId)),
    [affiliates, filterHeadId]
  );

  const handleReset = () => {
    setName('');
    setQuantity('1');
    setLimitAmount('');
    setP2pPayin('0');
    setP2pPayout('0');
    setP2pFtt('0');
    setP2aPayin('0');
    setP2aPayout('0');
    setP2aFtt('0');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    const lim = Number(limitAmount);
    if (!name.trim() || !headId || !qty || !lim) {
      pushToast({ type: 'error', title: 'Missing Required Fields', description: 'Fill Affiliate Name, Head, Quantity, and Limit Amount.' });
      return;
    }
    addAffiliate({
      name: name.trim(),
      headId,
      quantity: qty,
      limitAmount: lim,
      p2pEnabled,
      p2aEnabled,
      rates: {
        p2pPayin: Number(p2pPayin) || 0,
        p2pPayout: Number(p2pPayout) || 0,
        p2pFtt: Number(p2pFtt) || 0,
        p2aPayin: Number(p2aPayin) || 0,
        p2aPayout: Number(p2aPayout) || 0,
        p2aFtt: Number(p2aFtt) || 0,
      },
    });
    handleReset();
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1140px]">
      {/* Top Form: Add Affiliate */}
      <form onSubmit={handleSubmit} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-[19px] font-bold text-[var(--color-text-main)]">Add Affiliate</h1>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Attach new affiliate seats directly under an active Head
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Affiliate Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter affiliate name"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Head *</label>
            <select
              value={headId}
              onChange={(e) => setHeadId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            >
              {chiefHeads.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Quantity *</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Limit Amount *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[var(--color-text-muted)]">₹</span>
              <input
                type="number"
                min="1"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 pl-7 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {[
            { label: 'P2P Commission', val: p2pEnabled, set: setP2pEnabled },
            { label: 'P2A Commission', val: p2aEnabled, set: setP2aEnabled },
          ].map((t) => (
            <div
              key={t.label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-4 py-3 flex items-center justify-between"
            >
              <span className="text-[13px] font-bold">{t.label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={t.val}
                onClick={() => t.set(!t.val)}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                  t.val ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-3">
              P2P Rate
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'Payin Percentage', val: p2pPayin, set: setP2pPayin },
                { label: 'Payout Percentage', val: p2pPayout, set: setP2pPayout },
                { label: 'FTT Percentage', val: p2pFtt, set: setP2pFtt },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[11px] font-semibold mb-1">{f.label}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#1d4ed8] mb-3">
              P2A Rate
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'PA Payin Percentage', val: p2aPayin, set: setP2aPayin },
                { label: 'PA Payout Percentage', val: p2aPayout, set: setP2aPayout },
                { label: 'PA FTT Percentage', val: p2aFtt, set: setP2aFtt },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[11px] font-semibold mb-1">{f.label}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={handleReset}>Reset</Button>
          <Button type="submit" variant="primary">
            <Plus className="w-4 h-4" />
            <span>Add Affiliate</span>
          </Button>
        </div>
      </form>

      {/* Bottom: Manage Affiliates */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-[17px] font-bold text-[var(--color-text-main)]">Manage Affiliates</h2>
          <select
            value={filterHeadId}
            onChange={(e) => setFilterHeadId(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
          >
            <option value="ALL">All Heads</option>
            {chiefHeads.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Affiliate Name</th>
                <th className="py-3 px-3">Head</th>
                <th className="py-3 px-3 text-right">Qty</th>
                <th className="py-3 px-3 text-right">Limit</th>
                <th className="py-3 px-3">P2P</th>
                <th className="py-3 px-3">P2A</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {visibleAffiliates.map((a) => (
                <tr key={a.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3 px-3 font-bold">{a.name}</td>
                  <td className="py-3 px-3">{a.headName}</td>
                  <td className="py-3 px-3 text-right font-semibold">{a.quantity}</td>
                  <td className="py-3 px-3 text-right font-bold tabular-nums">₹{a.limitAmount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3">{a.p2pEnabled ? `${a.rates.p2pPayin}% / ${a.rates.p2pPayout}%` : 'Off'}</td>
                  <td className="py-3 px-3">{a.p2aEnabled ? `${a.rates.p2aPayin}% / ${a.rates.p2aPayout}%` : 'Off'}</td>
                  <td className="py-3 px-3"><Badge tone="success">{a.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
