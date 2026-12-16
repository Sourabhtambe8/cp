import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Download, FileText, MessageSquare, RefreshCw, XCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge, statusTone } from '../common/Badge';
import { Button } from '../common/Button';
import { CopyButton } from '../common/CopyButton';
import { Transaction } from '../../types';
import { usePartner } from '../../services/partnerStore';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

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
  const { activeRole, updateTransactionStatus, resendWebhook, pushToast } = usePartner();
  const navigate = useNavigate();

  if (!transaction) return null;

  const canAction = transaction.reviewStatus !== 'Approved' && transaction.reviewStatus !== 'Rejected';
  const chatPath = activeRole === 'head' ? '/head/chat' : activeRole === 'chief' ? '/chief/chat' : '/commerce-partner/chat';

  return (
    <Modal
      open={!!transaction}
      onClose={onClose}
      title={`Transaction ${transaction.displayId}`}
      subtitle={`${transaction.portalName} · ${transaction.type} · ${formatDateTime(transaction.createdAt)}`}
      maxWidthClass="max-w-2xl"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => resendWebhook(transaction.id)}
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

          <div className="flex items-center gap-2">
            {canAction && (
              <>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<XCircle className="w-3.5 h-3.5" />}
                  onClick={() => {
                    updateTransactionStatus(transaction.id, 'Rejected', 'Rejected by Commerce Partner');
                    onClose();
                  }}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Clock className="w-3.5 h-3.5" />}
                  onClick={() => {
                    updateTransactionStatus(transaction.id, 'Hold', 'Placed on manual hold');
                    onClose();
                  }}
                >
                  Hold
                </Button>
                <Button
                  size="sm"
                  variant="success"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  onClick={() => {
                    updateTransactionStatus(transaction.id, 'Approved', 'Approved & settled by CP');
                    onClose();
                  }}
                >
                  Approve Fund
                </Button>
              </>
            )}
            <Button size="sm" variant="primary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-bold text-[var(--color-text-muted)]">
              Transaction Amount
            </div>
            <div className="text-[22px] font-extrabold tabular-nums text-[var(--color-text-main)]">
              {formatCompactCurrency(transaction.amount, transaction.currency)}
            </div>
            <div className="text-[11.5px] text-[var(--color-text-muted)]">
              Converted: ₹{transaction.convertedAmount.toLocaleString('en-IN')} (Rate {transaction.conversionRate}x)
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Badge tone={statusTone(transaction.transactionStatus)} dot>
              Tx: {transaction.transactionStatus}
            </Badge>
            <Badge tone={statusTone(transaction.reviewStatus)}>
              Review: {transaction.reviewStatus}
            </Badge>
            <Badge tone={statusTone(transaction.webhookStatus)}>
              Webhook: {transaction.webhookStatus}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">Display ID</div>
            <div className="font-bold flex items-center justify-between mt-0.5">
              <span>{transaction.displayId}</span>
              <CopyButton value={transaction.displayId} />
            </div>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">UTR / Network Hash</div>
            <div className="font-mono font-semibold flex items-center justify-between mt-0.5">
              <span className="truncate">{transaction.utr}</span>
              <CopyButton value={transaction.utr} />
            </div>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">Portal &amp; Domain</div>
            <div className="font-bold mt-0.5">{transaction.portalName}</div>
            <div className="text-[11px] text-[var(--color-text-muted)]">{transaction.portalDomain}</div>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">User Information</div>
            <div className="flex items-center justify-between mt-0.5">
              <button
                type="button"
                onClick={() => onOpenUser?.(transaction.userId)}
                className="font-bold text-[#1d4ed8] hover:underline"
              >
                {transaction.userId}
              </button>
              <Badge tone={transaction.repeatedUser ? 'info' : 'neutral'}>
                {transaction.repeatedUser ? 'Repeated User' : transaction.userType}
              </Badge>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">Payment Mode &amp; Category</div>
            <div className="font-bold mt-0.5">
              {transaction.paymentMode} · {transaction.category}
            </div>
            {transaction.cryptoNetwork && (
              <div className="text-[11px] text-[var(--color-text-muted)]">{transaction.cryptoNetwork}</div>
            )}
          </div>

          <div className="p-3 rounded-xl border border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-muted)]">
              {transaction.inventoryDetails ? 'Inventory Details' : 'Beneficiary / Account'}
            </div>
            <div className="font-semibold mt-0.5 break-all">
              {transaction.inventoryDetails || transaction.beneficiaryAccount || 'Standard Nodal Pool'}
            </div>
          </div>
        </div>

        {transaction.remarks && (
          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[12px]">
            <span className="font-bold text-[var(--color-text-main)]">Remarks: </span>
            <span className="text-[var(--color-text-body)]">{transaction.remarks}</span>
          </div>
        )}

        {/* File Proof Attachment matching step_197_shot_4 & step_197_shot_5 */}
        <div className="p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-bold text-[var(--color-text-main)]">File Proof (1)</span>
                <Badge tone="success">Approved Proof</Badge>
              </div>
              <div className="text-[11px] text-[var(--color-text-muted)]">
                receipt_{transaction.displayId.toLowerCase()}.png · Verified UTR {transaction.utr}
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
                description: `receipt_${transaction.displayId.toLowerCase()}.png`,
              })
            }
          >
            Download
          </Button>
        </div>
      </div>
    </Modal>
  );
};
