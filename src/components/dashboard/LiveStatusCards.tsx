import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  Landmark,
  MessageSquare,
  Paperclip,
  PlusCircle,
  ShieldCheck,
  Timer,
  UserCheck,
  UserCog,
  Users,
  XCircle,
} from 'lucide-react';
import { SupportThread, Transaction } from '../../types';

const LABEL_OPTIONS: Array<'VIP' | 'Repeated' | 'High Risk' | 'Verified'> = [
  'VIP',
  'Repeated',
  'Verified',
  'High Risk',
];

function formatTimerMMSS(seconds?: number): string {
  const s = Math.max(0, seconds ?? 172);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatClockOnly(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '10:01 A.M.';
  return d
    .toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    .replace('AM', 'A.M.')
    .replace('PM', 'P.M.');
}

function shortHexCode(displayId: string): string {
  const raw = displayId.replace(/^LP-(IN|OUT)-/i, '').toUpperCase();
  if (raw.length >= 6) return raw;
  return displayId.toUpperCase();
}

function currencySymbol(currency: string): string {
  if (currency === 'INR') return '₹';
  if (currency === 'USDT' || currency === 'USD') return '$';
  if (currency === 'EUR') return '€';
  if (currency === 'GBP') return '£';
  return currency.slice(0, 1);
}

/** Shared Figma `Pay in user` / `Repeated User` badge with `6252:42521` & `6268:42056` hover card */
interface UserBadgeHoverProps {
  tx: Transaction;
  onOpenUserDrawer?: (userId: string) => void;
}

export const UserBadgeHover: React.FC<UserBadgeHoverProps> = ({ tx, onOpenUserDrawer }) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'above' | 'below' }>({
    top: 0,
    left: 0,
    placement: 'above',
  });

  const isRepeated = tx.repeatedUser;
  const accounts = tx.linkedAccounts?.length ? tx.linkedAccounts : ['ICICI - XXXX1234', 'HDFC - XXXX5678'];
  const count = tx.totalPayinCount ?? (isRepeated ? 24 : 6);
  const totalAmt = tx.userTotalPayinAmount ?? 48750;

  const updateCoords = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceAbove = rect.top;
    const placement: 'above' | 'below' = spaceAbove > 250 ? 'above' : 'below';
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - 246);
    const top = placement === 'above' ? rect.top - 8 : rect.bottom + 8;
    setCoords({ top, left, placement });
  };

  useEffect(() => {
    if (!open) return;
    updateCoords();
    const handleScroll = () => updateCoords();
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [open]);

  return (
    <div
      ref={triggerRef}
      className="relative inline-flex"
      onMouseEnter={() => {
        updateCoords();
        setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
      onClick={(e) => {
        e.stopPropagation();
        updateCoords();
        setOpen((v) => !v);
      }}
    >
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#1b4dff0a] hover:bg-[#1b4dff18] text-[#2563eb] text-[12px] font-medium tracking-[-0.2px] cursor-pointer transition-colors select-none">
        {isRepeated ? <UserCog className="w-3.5 h-3.5 shrink-0" /> : <UserCheck className="w-3.5 h-3.5 shrink-0" />}
        <span>{isRepeated ? 'Repeated User' : 'Pay in user'}</span>
        <Info className="w-3.5 h-3.5 shrink-0 opacity-85" />
      </span>

      {open &&
        createPortal(
          <div
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: coords.left,
              top: coords.top,
              transform: coords.placement === 'above' ? 'translateY(-100%)' : 'translateY(0)',
            }}
            className="w-[238px] rounded-[12px] bg-[var(--color-bg-card)] border border-[#cbd5e1] dark:border-slate-700 shadow-[0_8px_24px_-4px_rgba(14,15,17,0.18)] z-50 text-left overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-[var(--color-border)]">
              <span className="w-6 h-6 rounded-full bg-[#1b4dff0f] text-[#2563eb] inline-flex items-center justify-center shrink-0">
                <Users className="w-3.5 h-3.5" />
              </span>
              <span className="text-[12px] font-semibold text-[var(--color-text-main)] tracking-[-0.2px]">
                Pay-in User Details
              </span>
            </div>

            <div className="p-3.5 flex flex-col gap-3 text-[12px]">
              <div className="flex flex-col gap-2.5 pb-3 border-b border-[var(--color-border)]">
                <div>
                  <div className="text-[var(--color-text-muted)] text-[11px]">Accounts</div>
                  <div className="font-medium text-[var(--color-text-main)] mt-0.5">{accounts[0]}</div>
                </div>
                <div>
                  <div className="text-[var(--color-text-muted)] text-[11px]">Account Name</div>
                  <div className="font-medium text-[var(--color-text-main)] mt-0.5">{accounts[1] || accounts[0]}</div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div>
                  <div className="text-[var(--color-text-muted)] text-[11px]">Total Pay-in Count</div>
                  <div className="font-semibold text-[var(--color-text-main)] mt-0.5">{count} Transactions</div>
                </div>
                <div>
                  <div className="text-[var(--color-text-muted)] text-[11px]">Total Pay-in Amount</div>
                  <div className="font-semibold text-[var(--color-text-main)] mt-0.5 tabular-nums">
                    ₹{totalAmt.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            {isRepeated && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (tx.userId && onOpenUserDrawer) onOpenUserDrawer(tx.userId);
                }}
                className="w-full px-3.5 py-2.5 border-t border-[var(--color-border)] flex items-center gap-2 text-[12px] font-medium text-[#1b4dff] hover:bg-[#1b4dff08] transition-colors"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span>+{Math.max(1, accounts.length - 2)} More Accounts</span>
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
};

interface PendingPayinCardProps {
  tx: Transaction;
  onSelect: (tx: Transaction) => void;
  onApprove: (txId: string) => void;
  onReject: (txId: string) => void;
  onOpenUserDrawer?: (userId: string) => void;
}

export const PendingPayinCard: React.FC<PendingPayinCardProps> = ({
  tx,
  onSelect,
  onApprove,
  onReject,
  onOpenUserDrawer,
}) => {
  const showInlineActions = Boolean(tx.isQuickApprove || tx.category === 'Manual');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(tx)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(tx);
        }
      }}
      className="group w-full text-left bg-[#eefbf4] dark:bg-emerald-950/25 border border-[#e2e8f0] dark:border-emerald-900/70 rounded-[10px] p-4 flex flex-col gap-3.5 shadow-[0_1px_1px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer relative"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-[8px] bg-[#fdf2f8] dark:bg-pink-950/40 flex items-center justify-center shrink-0 border border-pink-100 dark:border-pink-900/40">
            {tx.paymentMode === 'UPI' ? (
              <span className="text-[10px] font-black tracking-tight text-slate-800 dark:text-slate-100">UPI▸</span>
            ) : (
              <Landmark className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-[12px] text-[#0f172a] dark:text-slate-100 tracking-tight">
              {shortHexCode(tx.displayId)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11.5px] font-medium tracking-[-0.2px] ${
                tx.category === 'Auto'
                  ? 'bg-[#1b4dff0a] text-[#2563eb] dark:bg-blue-950/50 dark:text-blue-300'
                  : 'bg-[#f59e0b1a] text-[#b45309] dark:bg-amber-950/50 dark:text-amber-300'
              }`}
            >
              {tx.category}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 rounded-full bg-[#374151] text-[#f3f4f6] text-[10px] font-semibold inline-flex items-center justify-center shadow-xs">
              {currencySymbol(tx.currency)}
            </span>
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-slate-100 tabular-nums">
              {tx.amount.toLocaleString('en-IN')}
            </span>
          </div>
          <span className="text-[10.5px] text-[#64748b] dark:text-slate-400 leading-[14px] mt-0.5">
            {formatClockOnly(tx.createdAt)}
          </span>
          <div className="flex items-center gap-0.5 text-[11px] text-[#ff3b30] font-medium leading-[14px]">
            {tx.utrPriorityStar !== false && <span className="text-[13px] leading-none">*</span>}
            <span className="font-mono text-[10.5px]">{tx.utr.slice(0, 12)}</span>
          </div>
        </div>
      </div>

      {/* 3-Col Detail Grid */}
      <div className="grid grid-cols-3 gap-x-2 gap-y-2 text-left">
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8] leading-[14px]">Holder Name</div>
          <div className="text-[11px] font-bold text-[#1e293b] dark:text-slate-200 truncate">
            {tx.holderName || tx.userId}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8] leading-[14px]">
            {tx.paymentMode === 'UPI' ? 'UPI ID' : 'Account No.'}
          </div>
          <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
            {tx.paymentMode === 'UPI' ? tx.upiId || 'upi@axis' : tx.accountNo || tx.inventoryDetails || '-'}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8] leading-[14px]">Portal</div>
          <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">{tx.portalName}</div>
        </div>
        <div className="min-w-0 col-span-2">
          <div className="text-[10px] text-[#94a3b8] leading-[14px]">User ID</div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (tx.userId && onOpenUserDrawer) onOpenUserDrawer(tx.userId);
            }}
            className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 hover:text-[#2563eb] hover:underline truncate block text-left"
          >
            {tx.userId || 'Pending'}
          </button>
        </div>
      </div>

      {/* Bottom Badges & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <UserBadgeHover tx={tx} onOpenUserDrawer={onOpenUserDrawer} />

        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-full bg-[#1b4dff0a] text-[#2563eb] dark:bg-blue-950/50 dark:text-blue-300 text-[11px] font-medium">
            {tx.timeAgoLabel || '1m ago'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#1b4dff0a] text-[#2563eb] dark:bg-blue-950/50 dark:text-blue-300 text-[11px] font-medium">
            {tx.tagCode || 'PPI'}
          </span>

          <div
            className={`flex items-center gap-1.5 ml-1 transition-opacity ${
              showInlineActions ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <button
              type="button"
              title="Quick Approve"
              aria-label={`Approve ${tx.displayId}`}
              onClick={(e) => {
                e.stopPropagation();
                onApprove(tx.id);
              }}
              className="w-6 h-6 rounded-full text-[#11a75c] hover:bg-emerald-100 inline-flex items-center justify-center transition-colors"
            >
              <CheckCircle2 className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              title="Quick Reject"
              aria-label={`Reject ${tx.displayId}`}
              onClick={(e) => {
                e.stopPropagation();
                onReject(tx.id);
              }}
              className="w-6 h-6 rounded-full text-[#ff3838] hover:bg-rose-100 inline-flex items-center justify-center transition-colors"
            >
              <XCircle className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PendingPayoutCardProps {
  tx: Transaction;
  onSelect: (tx: Transaction) => void;
  onApprove: (txId: string) => void;
  onReject: (txId: string) => void;
  onToggleProcess: (txId: string, mode: 'process' | 'send-for-payout') => void;
  onAssignLabel: (txId: string, label: 'VIP' | 'Repeated' | 'High Risk' | 'Verified') => void;
  onOpenUserDrawer?: (userId: string) => void;
}

export const PendingPayoutCard: React.FC<PendingPayoutCardProps> = ({
  tx,
  onSelect,
  onApprove,
  onReject,
  onToggleProcess,
  onAssignLabel,
  onOpenUserDrawer,
}) => {
  const [labelPickerOpen, setLabelPickerOpen] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(tx)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(tx);
        }
      }}
      className="w-full text-left bg-[#fef2f2] dark:bg-rose-950/25 border border-[#e2e8f0] dark:border-rose-900/70 rounded-[10px] p-4 flex flex-col gap-3 shadow-[0_1px_1px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-rose-300 transition-all cursor-pointer relative"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-[8px] bg-white/80 dark:bg-rose-950/50 border border-rose-100 dark:border-rose-900/40 flex items-center justify-center shrink-0">
            <Landmark className="w-[18px] h-[18px] text-[#e11d48]" />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-[12px] text-[#0f172a] dark:text-slate-100 tracking-tight">
              {shortHexCode(tx.displayId)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11.5px] font-medium tracking-[-0.2px] ${
                tx.category === 'Manual'
                  ? 'bg-[#fcf2cc] text-[#b45309] dark:bg-amber-950/50 dark:text-amber-300'
                  : 'bg-[#1b4dff0a] text-[#2563eb] dark:bg-blue-950/50 dark:text-blue-300'
              }`}
            >
              {tx.category}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 rounded-full bg-[#374151] text-[#f3f4f6] text-[10px] font-semibold inline-flex items-center justify-center shadow-xs">
              {currencySymbol(tx.currency)}
            </span>
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-slate-100 tabular-nums">
              {tx.amount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex items-center gap-0.5 text-[11px] text-[#ff3b30] font-medium leading-[14px] mt-0.5">
            {tx.utrPriorityStar !== false && <span className="text-[13px] leading-none">*</span>}
            <span className="font-mono text-[10.5px]">{tx.utr.slice(0, 12)}</span>
          </div>
          <span className="text-[10.5px] text-[#64748b] dark:text-slate-400 leading-[14px]">
            {formatClockOnly(tx.createdAt)}
          </span>
        </div>
      </div>

      {/* User Hover Badge */}
      <div>
        <UserBadgeHover tx={tx} onOpenUserDrawer={onOpenUserDrawer} />
      </div>

      {/* Process & Send for Payout Interactive Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        {tx.payoutProcessState === 'processing' ? (
          <span
            onClick={(e) => e.stopPropagation()}
            className="px-2.5 py-1 rounded-full bg-[#f59e0b1a] text-[#b45309] dark:text-amber-300 text-[12px] font-medium tracking-[-0.2px] tabular-nums inline-flex items-center gap-1"
          >
            <Timer className="w-3 h-3 animate-pulse" />
            {formatTimerMMSS(tx.payoutTimerSeconds)}
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleProcess(tx.id, 'process');
            }}
            className="px-2.5 py-1 rounded-full bg-[#1b4dff0a] hover:bg-[#1b4dff1a] text-[#2563eb] dark:text-blue-300 text-[12px] font-medium tracking-[-0.2px] transition-colors"
          >
            Process
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleProcess(tx.id, 'send-for-payout');
          }}
          className={`px-2.5 py-1 rounded-full text-[12px] font-medium tracking-[-0.2px] transition-colors ${
            tx.payoutProcessState === 'sent'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-[#1b4dff0a] hover:bg-[#1b4dff1a] text-[#2563eb] dark:text-blue-300'
          }`}
        >
          {tx.payoutProcessState === 'sent' ? 'Sent for payout ✓' : 'Send for payout'}
        </button>
      </div>

      {/* Time Ago & Quick Action Circles */}
      <div className="flex items-center gap-3">
        <span className="px-2 py-0.5 rounded-full bg-[#1b4dff0a] text-[#2563eb] dark:text-blue-300 text-[11.5px] font-medium">
          {tx.timeAgoLabel || '13m'}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Approve Payout"
            aria-label={`Approve payout ${tx.displayId}`}
            onClick={(e) => {
              e.stopPropagation();
              onApprove(tx.id);
            }}
            className="w-6 h-6 rounded-full text-[#11a75c] hover:bg-emerald-100 inline-flex items-center justify-center transition-colors"
          >
            <CheckCircle2 className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            title="Reject Payout"
            aria-label={`Reject payout ${tx.displayId}`}
            onClick={(e) => {
              e.stopPropagation();
              onReject(tx.id);
            }}
            className="w-6 h-6 rounded-full text-[#ff3838] hover:bg-rose-100 inline-flex items-center justify-center transition-colors"
          >
            <XCircle className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Bottom User Label Bar or Assign User Label CTA */}
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        {tx.userLabel ? (
          <button
            type="button"
            onClick={() => setLabelPickerOpen((v) => !v)}
            className="w-full h-9 px-3 rounded-[8px] bg-[#0e0f110f] dark:bg-slate-800/80 border border-[#0e0f1129] dark:border-slate-700 flex items-center justify-between text-[13.5px] font-medium text-[#3d4a5c] dark:text-slate-200 hover:bg-[#0e0f1118] transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#3d4a5c] dark:text-slate-300" />
              <span>{tx.userLabel}</span>
            </span>
            <span className="text-[11px] text-[var(--color-text-muted)]">Change</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setLabelPickerOpen((v) => !v)}
            className="w-full h-9 px-3 rounded-[8px] bg-[#f59e0b29] hover:bg-[#f59e0b3d] border border-[#0e0f1108] flex items-center justify-center gap-1 text-[13.5px] font-medium text-[#d97706] dark:text-amber-300 transition-colors"
          >
            <span>Assign user label</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {labelPickerOpen && (
          <div className="absolute left-0 right-0 bottom-full mb-1.5 p-1.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal z-30 grid grid-cols-2 gap-1.5">
            {LABEL_OPTIONS.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => {
                  onAssignLabel(tx.id, lbl);
                  setLabelPickerOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-left transition-colors ${
                  tx.userLabel === lbl
                    ? 'bg-indigo-50 text-[#1d4ed8]'
                    : 'hover:bg-[var(--color-hover)] text-[var(--color-text-main)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export interface ActionColumnItem {
  kind: 'THREAD' | 'PAYIN' | 'PAYOUT';
  id: string;
  code: string;
  txType: 'PAYIN' | 'PAYOUT';
  portalName: string;
  amount: number;
  currency: string;
  message: string;
  senderRole: string;
  createdAt: string;
  ageLabel: string;
  status: string;
  linkedTx: Transaction | null;
  thread?: SupportThread;
}

interface ActionRequiredCardProps {
  item: ActionColumnItem;
  onSelectTx: (tx: Transaction) => void;
  onOpenChat: (threadCode: string) => void;
  onApproveAction: (item: ActionColumnItem, reason: string) => void;
  onRejectAction: (item: ActionColumnItem, reason: string) => void;
  onAssignUserId: (txId: string, userId: string) => void;
  onAssignUserLabel: (txId: string, label: 'VIP' | 'Repeated' | 'High Risk' | 'Verified') => void;
  onSendAsNewPayout: (item: ActionColumnItem) => void;
  onOpenUserDrawer?: (userId: string) => void;
}

export const ActionRequiredCard: React.FC<ActionRequiredCardProps> = ({
  item,
  onSelectTx,
  onOpenChat,
  onApproveAction,
  onRejectAction,
  onAssignUserId,
  onAssignUserLabel,
  onSendAsNewPayout,
  onOpenUserDrawer,
}) => {
  const tx = item.linkedTx;
  const [userIdDraft, setUserIdDraft] = useState(tx?.userId || '');
  const [userIdAdded, setUserIdAdded] = useState(Boolean(tx?.userId));
  const [labelMenuOpen, setLabelMenuOpen] = useState(false);

  const variant =
    tx?.actionVariant ||
    (item.kind === 'THREAD'
      ? item.txType === 'PAYOUT'
        ? 'thread-payout'
        : 'thread-payin'
      : item.txType === 'PAYOUT'
      ? 'paid-by-branch'
      : 'missing-user-id');

  const isPaidByBranch = variant === 'paid-by-branch';
  const isMissingUserId = variant === 'missing-user-id';
  const isThreadPayout = variant === 'thread-payout';
  const isThreadPayin = variant === 'thread-payin';

  const cardBg = isPaidByBranch
    ? 'bg-[#fef2f2] dark:bg-rose-950/25'
    : isMissingUserId
    ? 'bg-[#eefbf4] dark:bg-emerald-950/25'
    : isThreadPayin
    ? 'bg-[#edf1ff] dark:bg-indigo-950/30'
    : 'bg-[#fcf2cc] dark:bg-amber-950/30';

  const holderName = tx?.holderName || (isPaidByBranch ? 'Rahul' : 'Ritesh');
  const accountNo = tx?.accountNo || tx?.beneficiaryAccount || '8469784821';
  const ifsc = tx?.ifscCode || (item.txType === 'PAYOUT' ? 'SBIN0008765' : 'ICIC0001284');
  const utr = tx?.utr || 'UTR82736482';
  const modeLabel = tx?.category || 'Auto';
  const attachmentCount = tx?.attachmentCount ?? 1;

  return (
    <article
      onClick={() => tx && onSelectTx(tx)}
      className={`w-full ${cardBg} border border-[#e2e8f0] dark:border-slate-800 rounded-[12px] p-4 flex flex-col gap-3 shadow-[0_1px_1px_rgba(0,0,0,0.04)] hover:shadow-md transition-all cursor-pointer`}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <div
            className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${
              item.txType === 'PAYOUT'
                ? 'bg-[#eff6ff] dark:bg-slate-800 text-[#2563eb]'
                : 'bg-[#fdf2f8] dark:bg-pink-950/40 text-slate-900 dark:text-slate-100'
            }`}
          >
            {item.txType === 'PAYOUT' ? (
              <Landmark className="w-4 h-4" />
            ) : (
              <span className="text-[10px] font-black tracking-tight">UPI▸</span>
            )}
          </div>

          <span className="font-bold text-[12px] text-[#0f172a] dark:text-slate-100">
            {tx ? shortHexCode(tx.displayId) : item.code}
          </span>

          {(isPaidByBranch || isMissingUserId) && (
            <span
              className={`px-2 py-0.5 rounded-full text-[11.5px] font-medium ${
                item.txType === 'PAYOUT'
                  ? 'bg-[#ff383814] text-[#ff3838]'
                  : 'bg-[#1b4dff0a] text-[#2563eb]'
              }`}
            >
              {item.txType === 'PAYOUT' ? 'Payout' : 'Pay-In'}
            </span>
          )}

          <span
            className={`px-2 py-0.5 rounded-full text-[11.5px] font-medium ${
              modeLabel === 'Manual'
                ? isThreadPayout
                  ? 'bg-[#fcf2cc] border border-amber-300/80 text-[#b45309]'
                  : 'bg-[#0e0f110f] text-[#455468]'
                : 'bg-[#1b4dff0a] text-[#2563eb]'
            }`}
          >
            {modeLabel}
          </span>

          {(isThreadPayin || isThreadPayout) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenChat(item.thread?.threadCode || item.code);
              }}
              className="px-2 py-0.5 rounded-full bg-[#0e0f110f] hover:bg-[#0e0f111f] text-[#455468] dark:text-slate-200 text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Thread</span>
            </button>
          )}
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 rounded-full bg-[#374151] text-[#f3f4f6] text-[10px] font-semibold inline-flex items-center justify-center">
              {currencySymbol(item.currency)}
            </span>
            <span className="text-[12.5px] font-semibold text-[#0f172a] dark:text-slate-100 tabular-nums">
              {item.amount.toLocaleString('en-IN')}
            </span>
          </div>
          {isThreadPayout && (
            <div className="flex items-center gap-0.5 text-[11px] text-[#ff3b30] font-medium mt-0.5">
              <span>*</span>
              <span className="font-mono text-[10.5px]">{utr.slice(0, 12)}</span>
            </div>
          )}
          <span className="text-[10px] text-[#94a3b8] mt-0.5">{formatClockOnly(item.createdAt)}</span>
        </div>
      </div>

      {/* 3x2 Detail Grid */}
      <div className="grid grid-cols-3 gap-x-2 gap-y-2 text-left">
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8]">
            {item.txType === 'PAYOUT' ? 'Beneficiary Name' : 'Holder Name'}
          </div>
          <div className="text-[11px] font-bold text-[#1e293b] dark:text-slate-100 truncate">{holderName}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8]">Account No.</div>
          <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">{accountNo}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-[#94a3b8]">IFSC</div>
          <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">{ifsc}</div>
        </div>

        {isPaidByBranch ? (
          <>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">User ID</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
                {tx?.userId || 'AUTO-GENERATED'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">Portal</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
                {item.portalName}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">Remark</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
                {tx?.remarks || '-'}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">Portal</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
                {item.portalName}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">UTR</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">{utr}</div>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-[#94a3b8]">Reason</div>
              <div className="text-[11px] font-medium text-[#1e293b] dark:text-slate-200 truncate">
                {item.message || '-'}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Variant A: Paid By Branch + 60sec */}
      {isPaidByBranch && (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#0a99521a] text-[#11a75c] text-[12px] font-medium inline-flex items-center gap-1">
              <span>Paid By Branch</span>
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#dbeafeb3] text-[#1d4ed8] text-[10.5px] font-bold tabular-nums">
              {tx?.branchCountdownSec ?? 60}sec
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (tx) onSelectTx(tx);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563eb] hover:underline"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>View Attachment ({attachmentCount})</span>
            </button>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-[#dbeafeb3] text-[#1d4ed8] text-[10px] font-bold">
                {tx?.timeAgoLabel || item.ageLabel || '1m ago'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#f1f5f9] text-[#334155] text-[10px] font-bold">
                {tx?.tagCode || 'PPI'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onApproveAction(item, 'Fund Received confirmed by CP');
              }}
              className="min-h-[32px] py-1.5 px-2 rounded-[8px] bg-[#11a75c] hover:bg-[#0e9350] text-white text-[11px] sm:text-[12px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Fund Received</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRejectAction(item, 'Fund Not Received reported by CP');
              }}
              className="min-h-[32px] py-1.5 px-2 rounded-[8px] bg-[#ff3838] hover:bg-[#e12d2d] text-white text-[11px] sm:text-[12px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap shadow-xs transition-colors"
            >
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Fund Not Received</span>
            </button>
          </div>
        </>
      )}

      {/* Variant B: Missing User ID + Time Cross */}
      {isMissingUserId && (
        <>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (tx) onSelectTx(tx);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563eb] hover:underline"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>View Attachment ({attachmentCount})</span>
            </button>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-[#dbeafeb3] text-[#1d4ed8] text-[10px] font-bold">
                {tx?.timeAgoLabel || item.ageLabel || '1m ago'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#f1f5f9] text-[#334155] text-[10px] font-bold">
                {tx?.tagCode || 'PPI'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
            {!userIdAdded ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={userIdDraft}
                  onChange={(e) => setUserIdDraft(e.target.value)}
                  placeholder="Enter User ID"
                  className="flex-1 min-w-0 h-9 px-2.5 rounded-[8px] bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-700 text-[13px] text-[var(--color-text-main)] placeholder:text-[#afbaca] focus:outline-none focus:ring-2 focus:ring-[#1b4dff]/25"
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextId = userIdDraft.trim() || 'User123';
                    setUserIdDraft(nextId);
                    setUserIdAdded(true);
                    if (tx) onAssignUserId(tx.id, nextId);
                  }}
                  className="h-9 px-3 rounded-[8px] bg-white hover:bg-[#1b4dff0a] border border-[#1b4dff] text-[#1b4dff] text-[13px] font-medium whitespace-nowrap transition-colors"
                >
                  Add User ID
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userIdDraft}
                    onChange={(e) => setUserIdDraft(e.target.value)}
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-[8px] bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-700 text-[13px] font-medium text-[#475569] dark:text-slate-200"
                  />
                  {onOpenUserDrawer && userIdDraft && (
                    <button
                      type="button"
                      onClick={() => onOpenUserDrawer(userIdDraft)}
                      className="text-[11.5px] font-semibold text-[#2563eb] hover:underline px-1.5"
                    >
                      View
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onApproveAction(item, `User ${userIdDraft} assigned & marked done`)}
                  className="w-full h-7 rounded-[8px] bg-[#11a75c] hover:bg-[#0e9350] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1 shadow-xs transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark As Done</span>
                </button>
              </div>
            )}

            <div className="w-full h-7 px-2 rounded-[8px] bg-[#fff5f4] dark:bg-rose-950/40 border border-[#ff574d] text-[#e92215] dark:text-rose-300 text-[12px] font-medium inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Time Cross</span>
            </div>
          </div>
        </>
      )}

      {/* Variant C1 / C2: Thread Pay-In & Thread Payout */}
      {(isThreadPayin || isThreadPayout) && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#1b4dff0a] text-[#2563eb] text-[11.5px] font-medium">
              {tx?.timeAgoLabel || item.ageLabel || '1m ago'}
            </span>
            {isThreadPayin && (
              <span className="px-2 py-0.5 rounded-full bg-[#1b4dff0a] text-[#2563eb] text-[11.5px] font-medium">
                {tx?.tagCode || 'PPI'}
              </span>
            )}
          </div>

          {isThreadPayout && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setLabelMenuOpen((o) => !o)}
                className="w-full h-8 px-3 rounded-[8px] bg-[#0e0f110f] dark:bg-slate-800/80 border border-[#0e0f1129] dark:border-slate-700 flex items-center gap-1.5 text-[13px] font-medium text-[#3d4a5c] dark:text-slate-200"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{tx?.userLabel || 'VIP'}</span>
              </button>
              {labelMenuOpen && tx && (
                <div className="absolute left-0 right-0 bottom-full mb-1 p-1.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal z-30 grid grid-cols-2 gap-1">
                  {LABEL_OPTIONS.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => {
                        onAssignUserLabel(tx.id, lbl);
                        setLabelMenuOpen(false);
                      }}
                      className="px-2 py-1 rounded-lg text-[11.5px] font-semibold text-left hover:bg-[var(--color-hover)]"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {isThreadPayout && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSendAsNewPayout(item);
                }}
                className="flex-1 h-7 px-2 rounded-[8px] bg-[#1b4dff] hover:bg-[#1440df] text-white text-[11.5px] font-medium whitespace-nowrap transition-colors"
              >
                Send as new payout
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onApproveAction(item, 'Sent to same user & resolved');
              }}
              className="flex-1 h-7 px-2 rounded-[8px] bg-[#11a75c] hover:bg-[#0e9350] text-white text-[11.5px] font-medium whitespace-nowrap transition-colors"
            >
              Send to same user
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRejectAction(item, 'Case rejected from Live Status');
              }}
              className="px-2.5 h-7 rounded-[8px] bg-[#ff3838] hover:bg-[#e12d2d] text-white text-[11.5px] font-medium whitespace-nowrap transition-colors"
            >
              Reject Case
            </button>
          </div>
        </>
      )}
    </article>
  );
};
