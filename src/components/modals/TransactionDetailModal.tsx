import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CloudUpload,
  Download,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge, statusTone } from '../common/Badge';
import { Button } from '../common/Button';
import { CopyButton } from '../common/CopyButton';
import { Transaction } from '../../types';
import { usePartner } from '../../services/partnerStore';
import { formatDateTime } from '../../utils/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onOpenUser?: (userId: string) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onOpenUser,
}) => {
  const {
    activeRole,
    transactions,
    updateTransactionStatus,
    updateTransactionAmount,
    uploadTransactionSnapshot,
    resendWebhook,
    pushToast,
  } = usePartner();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const liveTx = transaction ? transactions.find((t) => t.id === transaction.id) ?? transaction : null;

  const [editingAmount, setEditingAmount] = useState(false);
  const [amountDraft, setAmountDraft] = useState('');

  useEffect(() => {
    if (liveTx) {
      setAmountDraft(String(liveTx.amount));
      setEditingAmount(false);
    }
  }, [liveTx?.id, liveTx?.amount]);

  if (!liveTx) return null;

  const canAction = liveTx.reviewStatus !== 'Approved' && liveTx.reviewStatus !== 'Rejected';
  const chatPath =
    activeRole === 'head'
      ? '/head/chat'
      : activeRole === 'chief'
      ? '/chief/chat'
      : '/commerce-partner/chat';

  const accountDisplay =
    liveTx.accountNo || liveTx.beneficiaryAccount || liveTx.upiId || liveTx.inventoryDetails || '1235182252';

  const handleSaveAmount = () => {
    const parsed = Number(amountDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      pushToast({ type: 'error', title: 'Invalid Amount', description: 'Enter a valid positive amount.' });
      return;
    }
    updateTransactionAmount(liveTx.id, parsed);
    setEditingAmount(false);
  };

  return (
    <Modal
      open={!!liveTx}
      onClose={onClose}
      title="Transaction Details"
      subtitle="Complete transaction information"
      maxWidthClass="max-w-[680px]"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => resendWebhook(liveTx.id)}
            >
              Resend Webhook
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={<MessageSquare className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                navigate(chatPath);
              }}
            >
              Open Chat
            </Button>
          </div>

          <div className="flex items-center gap-3">
            {canAction ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    updateTransactionStatus(liveTx.id, 'Approved', 'Approved & settled by CP');
                    onClose();
                  }}
                  className="h-10 px-[17px] rounded-[8px] border border-[#cbd5e1] bg-white dark:bg-slate-800 hover:bg-slate-50 text-[#0f172a] dark:text-slate-100 text-[14px] font-semibold transition-colors"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateTransactionStatus(liveTx.id, 'Rejected', 'Rejected by Commerce Partner');
                    onClose();
                  }}
                  className="h-10 px-4 rounded-[8px] bg-[#ff3838] hover:bg-[#e12d2d] text-white text-[14px] font-semibold shadow-[0_1px_2.5px_rgba(14,15,17,0.16)] transition-colors"
                >
                  Reject
                </button>
              </>
            ) : (
              <Button size="sm" variant="primary" onClick={onClose}>
                Close
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top Reference ID Pill + Live Status strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-[#e8edff] dark:bg-blue-950/60 border border-[#dce6f5] dark:border-blue-900">
            <FileText className="w-4 h-4 text-[#1d4ed8] shrink-0" />
            <span className="font-semibold text-[13px] text-[#1d4ed8] dark:text-blue-300">
              {liveTx.displayId}
            </span>
            <CopyButton value={liveTx.displayId} />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {liveTx.userId && (
              <button
                type="button"
                onClick={() => onOpenUser?.(liveTx.userId)}
                className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-[#1d4ed8] hover:underline"
              >
                User: {liveTx.userId}
              </button>
            )}
            <Badge tone={statusTone(liveTx.transactionStatus)} dot>
              {liveTx.transactionStatus}
            </Badge>
            <Badge tone={statusTone(liveTx.reviewStatus)}>{liveTx.reviewStatus}</Badge>
          </div>
        </div>

        {/* 2-Col Figma Info Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* UTR NUMBER */}
          <div className="p-4 rounded-[8px] border border-[#dce6f5] dark:border-slate-700 shadow-[0_1px_1px_rgba(14,15,17,0.06)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">
              UTR NUMBER
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="text-[15px] font-semibold text-[#0f172a] dark:text-slate-100 font-mono truncate">
                {liveTx.utr}
              </span>
              <CopyButton value={liveTx.utr} />
            </div>
          </div>

          {/* AMOUNT (Inline Editable like Figma Pencil icon) */}
          <div className="p-4 rounded-[8px] border border-[#dce6f5] dark:border-slate-700 shadow-[0_1px_1px_rgba(14,15,17,0.06)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">
              AMOUNT ({liveTx.currency})
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              {editingAmount ? (
                <div className="flex items-center gap-1.5 w-full">
                  <input
                    type="number"
                    value={amountDraft}
                    onChange={(e) => setAmountDraft(e.target.value)}
                    className="w-28 h-7 px-2 rounded border border-[#1b4dff] text-[14px] font-semibold text-[#0f3cd9] bg-white dark:bg-slate-900"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveAmount}
                    aria-label="Save Amount"
                    className="w-7 h-7 rounded bg-[#11a75c] text-white inline-flex items-center justify-center"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="text-[15px] font-semibold text-[#0f3cd9] dark:text-blue-400 tabular-nums">
                    {liveTx.amount.toLocaleString('en-IN')}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="Edit Amount"
                      aria-label="Edit Amount"
                      onClick={() => setEditingAmount(true)}
                      className="text-[#475569] hover:text-[#1b4dff] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <CopyButton value={String(liveTx.amount)} />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* MODE */}
          <div className="p-4 rounded-[8px] border border-[#dce6f5] dark:border-slate-700 shadow-[0_1px_1px_rgba(14,15,17,0.06)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">MODE</div>
            <div className="text-[15px] font-semibold text-[#0f172a] dark:text-slate-100 mt-2">
              {liveTx.paymentMode} · {liveTx.category}
            </div>
          </div>

          {/* DATE & TIME */}
          <div className="p-4 rounded-[8px] border border-[#dce6f5] dark:border-slate-700 shadow-[0_1px_1px_rgba(14,15,17,0.06)]">
            <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">
              DATE &amp; TIME
            </div>
            <div className="text-[15px] font-semibold text-[#0f172a] dark:text-slate-100 mt-2">
              {formatDateTime(liveTx.createdAt)}
            </div>
          </div>

          {/* ACCOUNT NUMBER Full Span */}
          <div className="sm:col-span-2 p-4 rounded-[8px] border border-[#dce6f5] dark:border-slate-700 shadow-[0_1px_1px_rgba(14,15,17,0.06)] flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">
                ACCOUNT NUMBER
              </div>
              <div className="text-[15px] font-semibold text-[#0f3cd9] dark:text-blue-400 mt-2 break-all">
                {accountDisplay}
              </div>
            </div>
            <CopyButton value={accountDisplay} />
          </div>
        </div>

        {/* REMARKS */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b] mb-2">REMARKS</div>
          <div className="px-4 py-3.5 rounded-[8px] bg-[#e8edff] dark:bg-blue-950/30 border border-[#e2e8f0] dark:border-slate-700 text-[14px] text-[#0f172a] dark:text-slate-100">
            {liveTx.remarks || 'No remarks attached'}
          </div>
        </div>

        {/* TRANSACTION SNAPSHOT (`6117:40888` empty dashed state + `6645:67340` upload receipt control) */}
        <div className="flex flex-col gap-2.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.5px] text-[#64748b]">
            TRANSACTION SNAPSHOT
          </div>

          {liveTx.snapshotName ? (
            <div className="p-3.5 rounded-[10px] bg-[#fafefc] dark:bg-slate-800/50 border border-[#e2e8f0] dark:border-slate-700 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[var(--color-text-main)] truncate">
                      {liveTx.snapshotName}
                    </span>
                    <Badge tone="success">Verified Proof</Badge>
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)] truncate">
                    Matched UTR {liveTx.utr} · {liveTx.portalName}
                  </div>
                </div>
              </div>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={() =>
                  pushToast({
                    type: 'success',
                    title: 'Proof Downloaded',
                    description: liveTx.snapshotName,
                  })
                }
              >
                Download
              </Button>
            </div>
          ) : (
            <div className="p-6 rounded-[8px] bg-[#fafefc] dark:bg-slate-900/40 border border-dashed border-[#e2e8f0] dark:border-slate-700 flex flex-col items-center justify-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-xs flex items-center justify-center text-[#64748b]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="text-[13px] font-medium text-[#64748b]">No snapshot available</div>
            </div>
          )}

          {/* Upload Receipt Area matching Figma `6645:67340` */}
          <div className="p-4 rounded-[10px] bg-white dark:bg-slate-900 border border-[#1b38601f] dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 border border-[#1b38601f] dark:border-slate-700 flex items-center justify-center shrink-0 text-[#455468]">
                <CloudUpload className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-medium text-[#455468] dark:text-slate-200 truncate">
                  {liveTx.snapshotName ? 'Replace Transaction Snapshot' : 'Upload Transaction Receipt'}
                </div>
                <div className="text-[12px] text-[#8897ae]">PNG, JPG or PDF formats, up to 5MB.</div>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  uploadTransactionSnapshot(liveTx.id, file.name);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3 rounded-[8px] bg-white dark:bg-slate-800 border border-[#0e0f1129] dark:border-slate-600 text-[13.5px] font-medium text-[#455468] dark:text-slate-200 hover:bg-slate-50 shadow-xs shrink-0"
            >
              Upload
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
