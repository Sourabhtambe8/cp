import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Info, RefreshCw, Search } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDateTime } from '../../utils/formatters';

export const SharedBalanceLimitPage: React.FC = () => {
  const {
    activeRole,
    activeAccount,
    chiefManagers,
    chiefHeads,
    branches,
    entityLimitLogs,
    allocateEntityLimit,
    pushToast,
  } = usePartner();

  const [limitsModalOpen, setLimitsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'Manager' | 'Head' | 'Branch'>(
    activeRole === 'head' ? 'Branch' : 'Manager'
  );
  const [search, setSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedActionModal, setSelectedActionModal] = useState<{
    targetType: 'Manager' | 'Head' | 'Branch';
    id: string;
    name: string;
    availableLimit: number;
    action: 'Credit' | 'Debit' | 'Cash Amount' | 'View';
  } | null>(null);
  const [creditSubTab, setCreditSubTab] = useState<'operational' | 'direct-cash'>('operational');
  const [actionAmount, setActionAmount] = useState('');
  const [actionRemarks, setActionRemarks] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (activeTab === 'Manager') {
      return chiefManagers
        .filter((m) => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))
        .map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          availableLimit: m.availableLimit,
          exposure: m.exposure,
          netBalance: m.netBalance,
        }));
    }
    if (activeTab === 'Head') {
      return chiefHeads
        .filter((h) => !q || h.name.toLowerCase().includes(q) || h.email.toLowerCase().includes(q))
        .map((h) => ({
          id: h.id,
          name: h.name,
          email: h.email,
          availableLimit: h.availableLimit,
          exposure: h.exposure,
          netBalance: h.netBalance,
        }));
    }
    return branches
      .filter((b) => !q || b.fullName.toLowerCase().includes(q) || b.email.toLowerCase().includes(q))
      .map((b) => ({
        id: b.id,
        name: b.fullName,
        email: b.email,
        availableLimit: b.availableLimit,
        exposure: 0,
        netBalance: b.availableLimit,
      }));
  }, [activeTab, branches, chiefHeads, chiefManagers, search]);

  const txDeltaTotal = activeRole === 'head' ? -4760 : 0;

  const handleConfirmAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActionModal || selectedActionModal.action === 'View') return;
    const amt = Number(actionAmount);
    if (!amt || Number.isNaN(amt) || amt <= 0) {
      pushToast({ type: 'error', title: 'Enter valid amount' });
      return;
    }
    allocateEntityLimit(
      selectedActionModal.targetType,
      selectedActionModal.id,
      selectedActionModal.action,
      amt,
      actionRemarks
    );
    setSelectedActionModal(null);
    setActionAmount('');
    setActionRemarks('');
  };

  const numAmt = Number(actionAmount) || 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Your Balance Overview */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Your Balance Overview</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Current credit, distribution, transactions and rewards
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLimitsModalOpen(true)}
              className="rounded-xl h-9 px-3.5 text-[#1d4ed8]"
            >
              <Eye className="w-4 h-4" />
              <span>View My Limits</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => pushToast({ type: 'info', title: 'Balances Refreshed' })}
              className="rounded-xl h-9 w-9 !px-0 shrink-0"
              aria-label="Refresh balance"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
            <div className="flex items-center justify-between text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Available Limit
              </span>
              <Info className="w-4 h-4 text-[#1d4ed8]" />
            </div>
            <div className="text-[24px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-2">
              ₹ {activeAccount.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11.5px] text-emerald-700 mt-1">Ready to allocate</div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--color-text-main)]">
              <span>Total Limit</span>
              <Info className="w-4 h-4 text-[var(--color-text-muted)]" />
            </div>
            <div className="text-[24px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-2">
              ₹ {activeAccount.totalLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Credit ceiling</div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--color-text-main)]">
              <span>Distributed Limit</span>
              <Info className="w-4 h-4 text-[var(--color-text-muted)]" />
            </div>
            <div className="text-[24px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-2">
              ₹ {activeAccount.distributedLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Managed distribution</div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--color-text-main)]">
              <span>Transaction Amount</span>
              <Info className="w-4 h-4 text-[var(--color-text-muted)]" />
            </div>
            <div className="text-[24px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-2">
              ₹ {txDeltaTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Payins &amp; payouts</div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12px] font-semibold text-[var(--color-text-main)]">Reward Amount</div>
                <div className="text-[11px] font-semibold text-amber-700">Active Yield</div>
              </div>
              <Info className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-[24px] font-extrabold text-amber-700 tabular-nums mt-2">
              ₹ {activeAccount.metrics.royalty.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Accrued yield</div>
          </div>
        </div>
      </div>

      {/* Bottom: Manage entity limits */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="mb-4">
          <h2 className="text-[17px] font-bold text-[var(--color-text-main)]">Manage entity limits</h2>
          <p className="text-[12px] text-[var(--color-text-muted)]">
            Pick who you want to work with, then choose what to do.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3 mb-4">
          <div className="flex items-center gap-4">
            {(activeRole === 'chief'
              ? ([
                  { key: 'Manager', count: chiefManagers.length },
                  { key: 'Head', count: chiefHeads.length },
                ] as const)
              : ([{ key: 'Branch', count: branches.length }] as const)
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`pb-2 -mb-[13px] border-b-2 text-[13px] font-bold inline-flex items-center gap-2 transition-colors ${
                  activeTab === t.key
                    ? 'border-[#1d4ed8] text-[#1d4ed8]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                }`}
              >
                <span>{t.key}</span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[11px]">
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or mobile..."
                className="h-9 pl-8 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] w-60 focus:outline-none"
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => pushToast({ type: 'info', title: 'Entity list refreshed' })}
              className="h-9 w-9 !px-0 rounded-xl shrink-0"
              aria-label="Refresh entity list"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Entity</th>
                <th className="py-3 px-3 text-right">Available Limit</th>
                <th className="py-3 px-3 text-right">Exposure</th>
                <th className="py-3 px-3 text-right">Net Balance</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[var(--color-text-muted)]">
                    No {activeTab.toLowerCase()} records matched your search.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3 px-3">
                      <div className="font-bold text-[var(--color-text-main)]">{r.name}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{r.email}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums">
                      ₹{r.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      ₹{r.exposure.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      ₹{r.netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {(['Credit', 'Debit', 'Cash Amount', 'View'] as const).map((act) => (
                          <button
                            key={act}
                            type="button"
                            onClick={() => {
                              setCreditSubTab('operational');
                              setActionAmount('');
                              setActionRemarks('');
                              setSelectedActionModal({
                                targetType: activeTab,
                                id: r.id,
                                name: r.name,
                                availableLimit: r.availableLimit,
                                action: act,
                              });
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold transition-colors ${
                              act === 'Credit'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : act === 'Debit'
                                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : act === 'Cash Amount'
                                ? 'border-indigo-200 bg-indigo-50 text-[#1d4ed8] hover:bg-indigo-100'
                                : 'border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {act}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View My Limits Modal */}
      <Modal
        open={limitsModalOpen}
        onClose={() => setLimitsModalOpen(false)}
        title="Your Account Limits"
        subtitle={`Username: ${activeAccount.name} (You) · Total available: ₹${activeAccount.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
        maxWidthClass="max-w-4xl"
      >
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3 text-right">Before</th>
                <th className="py-2.5 px-3 text-right">Transaction</th>
                <th className="py-2.5 px-3 text-right">Reward</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-right">Limits</th>
                <th className="py-2.5 px-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {entityLimitLogs.slice(0, rowsPerPage).map((log) => (
                <tr key={log.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-2.5 px-3 whitespace-nowrap">{formatDateTime(log.dateTime)}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">₹{log.beforeBalance.toLocaleString('en-IN')}</td>
                  <td
                    className={`py-2.5 px-3 text-right font-bold tabular-nums ${
                      log.transactionDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {log.transactionDelta >= 0 ? '+' : ''}
                    ₹{log.transactionDelta.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right text-amber-600 font-semibold tabular-nums">
                    +₹{log.rewardDelta.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold tabular-nums">
                    ₹{log.totalBalance.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">₹{log.limits.toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 text-[var(--color-text-muted)]">{log.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
            <span>Rows</span>
            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              className="h-8 px-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <Button type="button" variant="secondary" onClick={() => setLimitsModalOpen(false)}>Close</Button>
        </div>
      </Modal>

      {/* Exact Live Credit / Debit / Cash Amount / View Modals matching step_261 & step_279 */}
      <Modal
        open={Boolean(selectedActionModal)}
        onClose={() => setSelectedActionModal(null)}
        title={
          selectedActionModal?.action === 'Credit'
            ? 'Credit & Advance Transfer'
            : selectedActionModal?.action === 'Debit'
            ? 'Debit Transfer'
            : selectedActionModal?.action === 'Cash Amount'
            ? 'Cash Transfer Limit'
            : `Balance for ${selectedActionModal?.name || ''}`
        }
        subtitle={
          selectedActionModal?.action === 'Credit'
            ? `Allocating to ${selectedActionModal.name} (${selectedActionModal.targetType})`
            : selectedActionModal?.action === 'Debit'
            ? `Reducing limit from ${selectedActionModal.name} (${selectedActionModal.targetType})`
            : selectedActionModal?.action === 'Cash Amount'
            ? `Recovering cash from ${selectedActionModal?.name} (${selectedActionModal?.targetType})`
            : 'Current balances and complete history'
        }
        maxWidthClass="max-w-xl"
      >
        {selectedActionModal?.action === 'View' && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex justify-between items-center">
              <div>
                <div className="text-[11px] uppercase font-bold text-[var(--color-text-muted)]">
                  Entity: {selectedActionModal.name} ({selectedActionModal.targetType})
                </div>
                <div className="text-[18px] font-extrabold text-[#1d4ed8] mt-1 tabular-nums">
                  Total available: ₹{selectedActionModal.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl overflow-hidden">
              {[
                { label: 'Available Limit', val: selectedActionModal.availableLimit },
                { label: 'Total Limit', val: selectedActionModal.availableLimit },
                { label: 'Distributed Limit', val: 0 },
                { label: 'Transaction Amount', val: 0 },
              ].map((row) => (
                <div key={row.label} className="px-4 py-2.5 flex justify-between bg-[var(--color-bg-card)]">
                  <span className="font-semibold text-[var(--color-text-muted)]">{row.label}</span>
                  <span className="font-bold tabular-nums">₹{row.val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-1">
              <Button type="button" variant="secondary" onClick={() => setSelectedActionModal(null)}>Close</Button>
            </div>
          </div>
        )}

        {selectedActionModal && selectedActionModal.action !== 'View' && (
          <form onSubmit={handleConfirmAllocation} className="flex flex-col gap-3.5">
            {selectedActionModal.action === 'Credit' && (
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setCreditSubTab('operational')}
                  className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-colors ${
                    creditSubTab === 'operational'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  Credit Transfer (Operational)
                </button>
                <button
                  type="button"
                  onClick={() => setCreditSubTab('direct-cash')}
                  className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-colors ${
                    creditSubTab === 'direct-cash'
                      ? 'bg-[#1d4ed8] text-white'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  Direct Cash Against Credit
                </button>
              </div>
            )}

            {/* Transfer Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-2 text-[12px]">
              <div className="sm:col-span-5 p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                <div className="text-[10px] font-bold uppercase text-[var(--color-text-muted)]">Parent (You)</div>
                <div className="font-bold mt-0.5">{activeAccount.name}</div>
                <div className="text-[11px] text-[var(--color-text-muted)] tabular-nums">
                  Total available: ₹{activeAccount.availableLimit.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="sm:col-span-1 flex justify-center">
                <ArrowRight className="w-4 h-4 text-[#1d4ed8]" />
              </div>
              <div className="sm:col-span-5 p-3 rounded-xl border border-indigo-200 bg-indigo-50/50">
                <div className="text-[10px] font-bold uppercase text-[#1d4ed8]">Entity</div>
                <div className="font-bold mt-0.5">{selectedActionModal.name}</div>
                <div className="text-[11px] text-[#1d4ed8] tabular-nums">
                  Total available: ₹{selectedActionModal.availableLimit.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1">
                {selectedActionModal.action === 'Credit'
                  ? creditSubTab === 'operational'
                    ? 'Amount to allocate (INR) *'
                    : 'Advance credit amount to disburse (INR) *'
                  : selectedActionModal.action === 'Debit'
                  ? 'Amount to reduce (INR currency) *'
                  : 'Amount to clawback (INR currency) *'}
              </label>
              <input
                type="number"
                min="1"
                value={actionAmount}
                onChange={(e) => setActionAmount(e.target.value)}
                placeholder="₹ 0.00 INR"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px] font-semibold"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(selectedActionModal.action === 'Credit'
                  ? [500, 1000, 5000, 25000]
                  : selectedActionModal.action === 'Debit'
                  ? [500, 1000, 5000]
                  : [200, 500, 1000]
                ).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setActionAmount(String(preset))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[11.5px] font-semibold hover:bg-[var(--color-hover)]"
                  >
                    {selectedActionModal.action === 'Credit' ? '+' : '-'}₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
                {selectedActionModal.action === 'Debit' && (
                  <button
                    type="button"
                    onClick={() => setActionAmount(String(Math.max(100, selectedActionModal.availableLimit)))}
                    className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11.5px] font-semibold"
                  >
                    Max reducible
                  </button>
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11.5px] font-semibold mb-1">
                <span>Remarks (optional)</span>
                <span className="text-[var(--color-text-muted)]">{actionRemarks.length}/500</span>
              </div>
              <input
                type="text"
                maxLength={500}
                value={actionRemarks}
                onChange={(e) => setActionRemarks(e.target.value)}
                placeholder="Optional settlement reference"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
              />
            </div>

            {/* CALCULATION preview box */}
            <div className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] flex justify-between">
              <span className="font-bold uppercase text-[var(--color-text-muted)]">Calculation</span>
              <span className="font-bold tabular-nums">
                New Entity Limit: ₹
                {(selectedActionModal.action === 'Credit'
                  ? selectedActionModal.availableLimit + numAmt
                  : Math.max(0, selectedActionModal.availableLimit - numAmt)
                ).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {selectedActionModal.action === 'Credit' && creditSubTab === 'direct-cash' && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11.5px] text-amber-800 font-semibold">
                Warning: This transfer is not recoverable.
              </div>
            )}

            {selectedActionModal.action === 'Cash Amount' && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-[11.5px] text-rose-700 font-semibold">
                <span>Reset all downlevel cash to ₹0.00</span>
                <button
                  type="button"
                  onClick={() => {
                    setActionAmount(String(Math.max(100, selectedActionModal.availableLimit)));
                    pushToast({ type: 'warning', title: 'Clawback Amount Loaded' });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                >
                  Debit Cash →
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedActionModal(null)}>Cancel</Button>
              <Button
                type="submit"
                variant={selectedActionModal.action === 'Debit' ? 'danger' : 'primary'}
              >
                {selectedActionModal.action === 'Credit'
                  ? creditSubTab === 'operational'
                    ? '+ Allocate Limit'
                    : 'Disburse Advance Credit'
                  : selectedActionModal.action === 'Debit'
                  ? 'Reduce Limit'
                  : 'Submit →'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
