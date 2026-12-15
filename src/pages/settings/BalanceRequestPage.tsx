import React, { useMemo, useState } from 'react';
import { Download, History, Plus, Search } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { BalanceRequestLog, CurrencyCode, PaymentMode } from '../../types';
import { exportToCsv } from '../../utils/exportCsv';
import { formatCompactCurrency, formatCurrency, formatDateTime } from '../../utils/formatters';

export const BalanceRequestPage: React.FC = () => {
  const { balanceRequests, metrics, createBalanceRequest, pushToast } = usePartner();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Pending' | 'Approved' | 'Rejected'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);

  const [requestType, setRequestType] = useState<BalanceRequestLog['requestType']>('Balance Top-Up');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('IMPS');
  const [amount, setAmount] = useState('25000');
  const [referenceUtr, setReferenceUtr] = useState('');
  const [remarks, setRemarks] = useState('');

  const filtered = useMemo(
    () =>
      balanceRequests.filter((r) => {
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            r.requestId.toLowerCase().includes(q) ||
            r.referenceUtr.toLowerCase().includes(q) ||
            r.remarks.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [balanceRequests, search, statusFilter]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) {
      pushToast({ type: 'error', title: 'Invalid Amount', description: 'Enter a positive request amount.' });
      return;
    }
    if (!referenceUtr.trim()) {
      pushToast({ type: 'error', title: 'Reference Required', description: 'Enter a UTR or internal reference.' });
      return;
    }
    createBalanceRequest({
      requestType,
      amount: num,
      currency,
      referenceUtr: referenceUtr.trim(),
      paymentMode,
      remarks: remarks.trim() || `${requestType} request`,
    });
    setModalOpen(false);
    setReferenceUtr('');
    setRemarks('');
  };

  const handleExport = () => {
    exportToCsv(
      'lazerpay-balance-requests.csv',
      ['Request ID', 'Type', 'Amount', 'Currency', 'Mode', 'Reference', 'Status', 'Requested At'],
      filtered.map((r) => [
        r.requestId,
        r.requestType,
        r.amount,
        r.currency,
        r.paymentMode,
        r.referenceUtr,
        r.status,
        formatDateTime(r.requestedAt),
      ])
    );
    pushToast({ type: 'success', title: 'Balance Requests Exported' });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#1d4ed8] text-white flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold">Balance Request &amp; Limit Logs</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Submit top-ups, exposure limit increases, or settlement payout requests.
            </p>
          </div>
        </div>
        <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
          New Balance Request
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card">
          <div className="text-[12px] text-[var(--color-text-muted)]">Available Balance</div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1 text-[#1d4ed8]">
            {formatCurrency(metrics.balance, 'INR')}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card">
          <div className="text-[12px] text-[var(--color-text-muted)]">Current Exposure</div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1">
            {formatCurrency(metrics.exposure, 'INR')}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-card">
          <div className="text-[12px] text-[var(--color-text-muted)]">Pending Requests</div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1 text-amber-600">
            {balanceRequests.filter((r) => r.status === 'Pending').length}
          </div>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="requests"
        />
      </div>

      {/* Table */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search request ID, UTR, remarks..."
                className="h-9 pl-9 pr-3 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
            >
              <option value="ALL">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <Button size="sm" variant="secondary" icon={<Download className="w-3.5 h-3.5" />} onClick={handleExport}>
            Export CSV
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[var(--color-bg-surface)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="py-3 px-4 font-bold">Request ID</th>
                <th className="py-3 px-4 font-bold">Type</th>
                <th className="py-3 px-4 font-bold">Amount</th>
                <th className="py-3 px-4 font-bold">Reference / Mode</th>
                <th className="py-3 px-4 font-bold">Requested At</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3 px-4 font-bold text-[#1d4ed8]">{r.requestId}</td>
                  <td className="py-3 px-4 font-semibold">{r.requestType}</td>
                  <td className="py-3 px-4 font-extrabold tabular-nums">
                    {formatCompactCurrency(r.amount, r.currency)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-[11.5px]">{r.referenceUtr}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">{r.paymentMode}</div>
                  </td>
                  <td className="py-3 px-4 text-[11.5px] whitespace-nowrap">{formatDateTime(r.requestedAt)}</td>
                  <td className="py-3 px-4">
                    <Badge tone={statusTone(r.status)} dot>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-[12px] text-[var(--color-text-muted)]">
                    {r.reviewerNotes || r.remarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="requests"
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Balance / Limit Request"
        subtitle="Submit a liquidity top-up or exposure limit adjustment"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-3.5 text-[13px]">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Request Type</label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as BalanceRequestLog['requestType'])}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            >
              <option value="Balance Top-Up">Balance Top-Up</option>
              <option value="Exposure Increase">Exposure Increase</option>
              <option value="Settlement Payout">Settlement Payout</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              >
                <option value="INR">INR</option>
                <option value="USDT">USDT</option>
                <option value="AED">AED</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              >
                <option value="IMPS">IMPS</option>
                <option value="NEFT">NEFT</option>
                <option value="RTGS">RTGS</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Crypto TRC20">Crypto TRC20</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] font-bold"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">UTR / Reference ID *</label>
            <input
              type="text"
              value={referenceUtr}
              onChange={(e) => setReferenceUtr(e.target.value)}
              placeholder="Enter UTR or approval reference"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] font-mono"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Reason or settlement notes"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
