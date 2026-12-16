import React, { useMemo, useState } from 'react';
import { Check, Info, Plus, RefreshCw, Search, X } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { DeductRequestRecord } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const SharedDeductRequestsPage: React.FC = () => {
  const { deductRequests, createDeductRequest, respondDeductRequest, pushToast } = usePartner();

  const [requestType, setRequestType] = useState<'Cash Against Credit' | 'Cash Request' | 'All'>('Cash Against Credit');
  const [direction, setDirection] = useState<'Sent' | 'Received'>('Sent');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Processing' | 'Accepted' | 'Rejected'>('All');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [formType, setFormType] = useState<DeductRequestRecord['requestType']>('Cash Against Credit');
  const [formAmount, setFormAmount] = useState('');
  const [formRemarks, setFormRemarks] = useState('');

  const rows = useMemo(() => {
    return deductRequests.filter((r) => {
      if (requestType !== 'All' && r.requestType !== requestType) return false;
      if (r.direction !== direction) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (q && !r.requestId.toLowerCase().includes(q) && !r.entityName.toLowerCase().includes(q) && !r.remarks.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [deductRequests, direction, requestType, search, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(formAmount);
    if (!amt || Number.isNaN(amt) || amt <= 0) {
      pushToast({ type: 'error', title: 'Invalid Amount', description: 'Enter a valid amount above 0.' });
      return;
    }
    createDeductRequest({ requestType: formType, amount: amt, remarks: formRemarks });
    setModalOpen(false);
    setFormAmount('');
    setFormRemarks('');
    setDirection('Sent');
    setRequestType(formType === 'Fund Out' ? 'All' : formType);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Deduct Requests</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Accept or reject requests received from above. Track the requests you have sent below.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="primary" onClick={() => setModalOpen(true)} className="rounded-xl h-9 px-4">
              <Plus className="w-4 h-4" />
              <span>Create Request</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => pushToast({ type: 'info', title: 'Requests Synced' })}
              className="rounded-xl h-9 w-9 !px-0 shrink-0"
              aria-label="Refresh requests"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-border)]">
          <div className="flex flex-wrap items-center gap-2">
            {(['Cash Against Credit', 'Cash Request'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRequestType(t)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition-colors ${
                  requestType === t
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-[var(--color-bg-surface)] text-[var(--color-text-body)] border-[var(--color-border)]'
                }`}
              >
                {t}
              </button>
            ))}

            <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-0.5 ml-1">
              {(['Sent', 'Received'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDirection(d)}
                  className={`px-3 py-1 rounded-lg text-[12px] font-bold transition-colors ${
                    direction === d ? 'bg-[var(--color-bg-card)] text-[#1d4ed8] shadow-xs' : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['Pending', 'Processing', 'Accepted', 'Rejected', 'All'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold border ${
                  statusFilter === st
                    ? 'border-[#1d4ed8] bg-indigo-50 text-[#1d4ed8]'
                    : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
                }`}
              >
                {st}
              </button>
            ))}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search requests..."
                className="h-8 pl-8 pr-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Request ID</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Counterparty</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3">Remarks</th>
                <th className="py-3 px-3">Date &amp; Time</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[var(--color-text-muted)]">
                    No {direction.toLowerCase()} requests found for {requestType}.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3 px-3 font-bold text-[#1d4ed8]">{r.requestId}</td>
                    <td className="py-3 px-3">{r.requestType}</td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[var(--color-text-main)]">{r.entityName}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">{r.entityRole}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">
                      ₹{r.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-[var(--color-text-muted)]">{r.remarks}</td>
                    <td className="py-3 px-3 whitespace-nowrap text-[12px]">{formatDateTime(r.createdAt)}</td>
                    <td className="py-3 px-3">
                      <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {r.direction === 'Received' && r.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => respondDeductRequest(r.id, 'Accepted')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                          >
                            <Check className="w-3 h-3" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => respondDeductRequest(r.id, 'Rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold hover:bg-rose-100"
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11.5px] text-[var(--color-text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
          <Info className="w-4 h-4 text-[#1d4ed8] shrink-0" />
          <span>The amount will not be deducted from anyone&apos;s balance until the child accepts the request.</span>
        </div>
      </div>

      {/* Create Request Modal matching step_177_shot_4_head_limit_logs_create_modal.png */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Request"
        subtitle="Submit a new balance deduction or cash request"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Request Type</label>
            <select
              value={formType}
              onChange={(e) => setFormType(e.target.value as DeductRequestRecord['requestType'])}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            >
              <option value="Cash Against Credit">Cash Against Credit</option>
              <option value="Cash Request">Cash Request</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Amount *</label>
            <input
              type="number"
              min="1"
              value={formAmount}
              onChange={(e) => setFormAmount(e.target.value)}
              placeholder="₹ 0.00"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Remarks (optional)</label>
            <textarea
              rows={3}
              value={formRemarks}
              onChange={(e) => setFormRemarks(e.target.value)}
              placeholder="Add settlement context..."
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Submit</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
