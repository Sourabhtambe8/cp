import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  Filter,
  Info,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  Smile,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { TransactionDetailModal } from '../../components/modals/TransactionDetailModal';
import { Transaction } from '../../types';
import { formatCompactCurrency, formatDateTime, formatShortDate } from '../../utils/formatters';

const QUICK_EMOJIS = ['👍', '✅', '🙏', '📄', '⏳', '💬'];

export const ChatSystemPage: React.FC = () => {
  const { threads, transactions, sendThreadMessage, updateThreadStatus, toggleThreadMode, pushToast } =
    usePartner();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Pending' | 'Resolved' | 'Rejected'>('Pending');
  const [fundType, setFundType] = useState<'ALL' | 'PAYIN' | 'PAYOUT'>('ALL');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(threads[0]?.id ?? null);
  const [draft, setDraft] = useState('');
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [showFundDetailsCard, setShowFundDetailsCard] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [inspectTx, setInspectTx] = useState<Transaction | null>(null);

  useEffect(() => {
    const code = searchParams.get('thread');
    if (code) {
      const found = threads.find((t) => t.threadCode === code);
      if (found) {
        setSelectedThreadId(found.id);
        setStatusFilter(found.status);
      }
    }
  }, [searchParams, threads]);

  const filteredThreads = useMemo(
    () =>
      threads.filter((t) => {
        if (t.status !== statusFilter) return false;
        if (fundType !== 'ALL' && t.type !== fundType) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.threadCode.toLowerCase().includes(q) ||
            t.portalName.toLowerCase().includes(q) ||
            t.queryMessage.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [fundType, search, statusFilter, threads]
  );

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) ?? null,
    [selectedThreadId, threads]
  );

  const linkedTx = useMemo(
    () => (activeThread ? transactions.find((tx) => tx.displayId === activeThread.transactionId) ?? null : null),
    [activeThread, transactions]
  );

  const showMentionSuggestions = draft.endsWith('@');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendThreadMessage(activeThread.id, draft);
    setDraft('');
    setShowEmojiPicker(false);
  };

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden flex flex-col lg:flex-row min-h-[calc(100vh-120px)]">
      {/* Left Thread Sidebar */}
      <div className="w-full lg:w-[320px] border-b lg:border-b-0 lg:border-r border-[var(--color-border)] flex flex-col shrink-0">
        <div className="p-3.5 bg-gradient-to-r from-indigo-50/90 via-purple-50/70 to-rose-50/70 dark:from-slate-800 dark:to-slate-900 border-b border-[var(--color-border)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search threads…"
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
            />
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            {(
              [
                { id: 'Pending', icon: null },
                { id: 'Resolved', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
                { id: 'Rejected', icon: <Ban className="w-3.5 h-3.5" /> },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`flex-1 h-8 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center gap-1 border transition-colors ${
                  statusFilter === s.id
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-[var(--color-bg-card)] text-[var(--color-text-body)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                {s.icon}
                {s.id}
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
            <span className="font-semibold text-[var(--color-text-muted)]">Fund Type</span>
            <div className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-0.5">
              {(
                [
                  { id: 'ALL', label: 'ALL' },
                  { id: 'PAYIN', label: 'Pay-In' },
                  { id: 'PAYOUT', label: 'Pay-Out' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFundType(f.id)}
                  className={`px-2 py-0.5 rounded-md font-bold ${
                    fundType === f.id ? 'bg-indigo-100 text-[#1d4ed8]' : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5">
          {filteredThreads.length === 0 ? (
            <div className="py-12 text-center text-[12.5px] text-[var(--color-text-muted)]">
              <MessageSquare className="w-7 h-7 mx-auto mb-2 opacity-40" />
              No threads found
            </div>
          ) : (
            filteredThreads.map((thr) => {
              const selected = thr.id === selectedThreadId;
              const lastMsg = thr.messages[thr.messages.length - 1];
              return (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => setSelectedThreadId(thr.id)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-[#1d4ed8]/40'
                      : 'bg-[var(--color-bg-card)] border-transparent hover:bg-[var(--color-hover)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {thr.senderRole.slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold truncate">{thr.threadCode}</span>
                          <Badge tone={thr.type === 'PAYIN' ? 'success' : 'danger'}>{thr.type}</Badge>
                        </div>
                        <div className="text-[11.5px] text-[var(--color-text-muted)] truncate mt-0.5">
                          {lastMsg ? lastMsg.text : 'No messages yet'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10.5px] text-[var(--color-text-muted)]">
                        {formatShortDate(thr.createdAt)}
                      </div>
                      <div className="mt-1">
                        <Badge tone={statusTone(thr.status)}>{thr.status}</Badge>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Center Conversation Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {!activeThread ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h2 className="text-[18px] font-bold">Select a conversation</h2>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-1 max-w-sm">
              Choose a thread from the sidebar to view messages, manage details, and continue the conversation.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 w-full max-w-sm text-left text-[12.5px]">
              <div className="p-3 rounded-xl border border-[var(--color-border)] flex items-center gap-3">
                <Search className="w-4 h-4 text-[#1d4ed8]" />
                <span>Use <strong>Search</strong> to find threads quickly</span>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)] flex items-center gap-3">
                <Filter className="w-4 h-4 text-purple-600" />
                <span><strong>Filter</strong> by status or fund type</span>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)] flex items-center gap-3">
                <ArrowLeftRight className="w-4 h-4 text-teal-600" />
                <span>Switch between <strong>Branch</strong> &amp; <strong>Head</strong> modes</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="px-5 py-3.5 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white text-[11px] font-bold flex items-center justify-center">
                  {activeThread.senderRole.slice(0, 2)}
                </span>
                <div>
                  <h2 className="text-[15px] font-bold text-[var(--color-text-main)]">
                    {activeThread.threadCode} - {activeThread.queryMessage}
                  </h2>
                  <div className="flex items-center gap-2 text-[11.5px] text-[var(--color-text-muted)]">
                    <span>{activeThread.type}</span>
                    <span>·</span>
                    <Badge tone={statusTone(activeThread.status)}>{activeThread.status}</Badge>
                    <span>·</span>
                    <span>{activeThread.portalName}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleThreadMode(activeThread.id);
                    pushToast({
                      type: 'info',
                      title: 'Thread Mode Switched',
                      description: `Routing set to ${activeThread.assignedMode === 'Head' ? 'Branch' : 'Head'} desk.`,
                    });
                  }}
                  className="h-8 px-3 rounded-lg border border-[var(--color-border)] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--color-hover)]"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#1d4ed8]" />
                  Mode: {activeThread.assignedMode}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInfoPanel((s) => !s)}
                  aria-label="Toggle thread info"
                  className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center ${
                    showInfoPanel
                      ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                      : 'border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                  }`}
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Timeline + Live Thread Metadata & Show Fund Details Banner matching step_160_shot_1 */}
            <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-3 bg-[var(--color-bg-surface)]">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 shadow-xs max-w-md mx-auto w-full">
                <div className="grid grid-cols-2 gap-y-2 text-[12px]">
                  <span className="font-semibold text-[var(--color-text-muted)] uppercase text-[10.5px]">ID</span>
                  <span className="font-bold text-emerald-700 text-right">{activeThread.threadCode}</span>
                  <span className="font-semibold text-[var(--color-text-muted)] uppercase text-[10.5px]">TYPE</span>
                  <span className="font-bold text-right">{activeThread.type}</span>
                  <span className="font-semibold text-[var(--color-text-muted)] uppercase text-[10.5px]">NAME</span>
                  <span className="font-semibold text-right truncate">{activeThread.queryMessage}</span>
                  <span className="font-semibold text-[var(--color-text-muted)] uppercase text-[10.5px]">REVIEW STATUS</span>
                  <span className="font-bold text-right text-[#1d4ed8]">
                    {activeThread.type === 'PAYOUT' ? 'OWNER_HOLD_REJECT' : 'DISPUTE_ESCALATED'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFundDetailsCard((v) => !v)}
                  className="mt-3 w-full h-9 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 text-[#1d4ed8] text-[12px] font-bold transition-colors"
                >
                  {showFundDetailsCard ? 'Hide Fund Details' : 'Show Fund Details'}
                </button>
                {showFundDetailsCard && (
                  <div className="mt-3 pt-3 border-t border-[var(--color-border)] grid grid-cols-2 gap-y-1.5 text-[12px]">
                    <span className="text-[var(--color-text-muted)]">Display ID</span>
                    <span className="font-bold text-right text-[#1d4ed8]">
                      {linkedTx?.displayId || activeThread.transactionId}
                    </span>
                    <span className="text-[var(--color-text-muted)]">Amount</span>
                    <span className="font-bold text-right">
                      {linkedTx?.amount || activeThread.amount}
                    </span>
                    <span className="text-[var(--color-text-muted)]">Currency</span>
                    <span className="font-semibold text-right">{linkedTx?.currency || activeThread.currency}</span>
                    <span className="text-[var(--color-text-muted)]">Mode</span>
                    <span className="font-semibold text-right">{linkedTx?.paymentMode || 'BANK'}</span>
                    <span className="text-[var(--color-text-muted)]">User ID</span>
                    <span className="font-semibold text-right">{linkedTx?.userId || 'USR-4821'}</span>
                    <span className="text-[var(--color-text-muted)]">Account / VPA</span>
                    <span className="font-semibold text-right truncate">
                      {linkedTx?.beneficiaryAccount || linkedTx?.inventoryDetails || 'HDFC0001234'}
                    </span>
                  </div>
                )}
              </div>
              {activeThread.messages.map((msg) => {
                const isCp = msg.sender === 'CP';
                const isSys = msg.sender === 'SYSTEM';
                if (isSys) {
                  return (
                    <div key={msg.id} className="text-center text-[11px] text-[var(--color-text-muted)] py-1">
                      <span className="px-3 py-1 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                        {msg.text}
                      </span>
                    </div>
                  );
                }
                return (
                  <div key={msg.id} className={`flex flex-col ${isCp ? 'items-end' : 'items-start'}`}>
                    <div className="text-[10.5px] font-bold text-[var(--color-text-muted)] mb-1">
                      {msg.senderName} · {formatDateTime(msg.timestamp)}
                    </div>
                    <div
                      className={`max-w-lg px-4 py-2.5 rounded-2xl text-[13px] shadow-sm ${
                        isCp
                          ? 'bg-[#1d4ed8] text-white rounded-br-sm'
                          : 'bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[var(--color-text-main)] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                      {msg.attachmentName && (
                        <div className="mt-1.5 text-[11px] underline opacity-90">
                          📎 {msg.attachmentName}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="p-3.5 border-t border-[var(--color-border)] relative bg-[var(--color-bg-card)]">
              {showMentionSuggestions && (
                <div className="absolute bottom-16 left-12 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl shadow-modal p-1.5 w-48 z-20">
                  {['@HEAD', '@Branch', '@SettlementDesk'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraft((d) => `${d.slice(0, -1)}${m} `)}
                      className="w-full text-left px-3 py-1.5 rounded-lg text-[12px] font-semibold hover:bg-[var(--color-hover)]"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              {showEmojiPicker && (
                <div className="absolute bottom-16 right-14 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl shadow-modal p-2 flex gap-1.5 z-20">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setDraft((d) => `${d}${em}`);
                        setShowEmojiPicker(false);
                      }}
                      className="w-8 h-8 rounded-lg hover:bg-[var(--color-hover)] text-base"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Attach file"
                  onClick={() => {
                    sendThreadMessage(activeThread.id, 'Uploaded payment proof receipt.', 'utr-receipt-proof.pdf');
                    pushToast({ type: 'success', title: 'Attachment Uploaded' });
                  }}
                  className="w-9 h-9 rounded-xl border border-[var(--color-border)] inline-flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Enter @ to mention a person or chat"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                />

                <button
                  type="button"
                  aria-label="Insert emoji"
                  onClick={() => setShowEmojiPicker((s) => !s)}
                  className="w-9 h-9 rounded-xl border border-[var(--color-border)] inline-flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
                >
                  <Smile className="w-4 h-4" />
                </button>

                <Button type="submit" variant="primary" icon={<Send className="w-4 h-4" />}>
                  Send
                </Button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Right Info Panel: Transaction Details & Fund Details */}
      {activeThread && showInfoPanel && (
        <div className="w-full lg:w-[310px] border-t lg:border-t-0 lg:border-l border-[var(--color-border)] p-4 flex flex-col gap-3 bg-[var(--color-bg-surface)] overflow-y-auto">
          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            Transaction Details
          </h3>
          <div className="p-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[12px] flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Thread Code</span>
              <span className="font-bold text-[#1d4ed8]">{activeThread.threadCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Transaction ID</span>
              <span className="font-bold">{activeThread.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Portal</span>
              <span className="font-semibold">{activeThread.portalName}</span>
            </div>
            {linkedTx && (
              <>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">User ID</span>
                  <span className="font-bold">{linkedTx.userId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">UTR / Ref</span>
                  <span className="font-mono text-[11px]">{linkedTx.utr}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--color-text-muted)]">Tx Status</span>
                  <Badge tone={statusTone(linkedTx.transactionStatus)}>{linkedTx.transactionStatus}</Badge>
                </div>
              </>
            )}
          </div>

          <h3 className="text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] pt-1">
            Fund Details
          </h3>
          <div className="p-3 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[12px] flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Amount</span>
              <span className="font-extrabold tabular-nums">
                {formatCompactCurrency(activeThread.amount, activeThread.currency)}
              </span>
            </div>
            {linkedTx && (
              <>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Converted (INR)</span>
                  <span className="font-bold tabular-nums">₹{linkedTx.convertedAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Payment Mode</span>
                  <span className="font-semibold">{linkedTx.paymentMode}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--color-text-muted)]">Review Status</span>
                  <Badge tone={statusTone(linkedTx.reviewStatus)}>{linkedTx.reviewStatus}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--color-text-muted)]">Webhook</span>
                  <Badge tone={statusTone(linkedTx.webhookStatus)}>{linkedTx.webhookStatus}</Badge>
                </div>
                <div className="pt-1 border-t border-[var(--color-border)]">
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    {linkedTx.inventoryDetails ? 'Inventory Pool' : 'Beneficiary Account'}
                  </div>
                  <div className="font-mono text-[11px] mt-0.5 break-all">
                    {linkedTx.inventoryDetails || linkedTx.beneficiaryAccount || 'Standard Nodal Pool'}
                  </div>
                </div>
              </>
            )}
          </div>

          {linkedTx && (
            <Button size="sm" variant="secondary" onClick={() => setInspectTx(linkedTx)}>
              Inspect Full Transaction
            </Button>
          )}

          {activeThread.status === 'Pending' && (
            <div className="flex flex-col gap-2 mt-1">
              <Button
                size="sm"
                variant="success"
                onClick={() => updateThreadStatus(activeThread.id, 'Resolved', 'Fund Received')}
              >
                Fund Received &amp; Resolve
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => updateThreadStatus(activeThread.id, 'Rejected', 'Rejected via Chat')}
              >
                Reject Thread
              </Button>
            </div>
          )}
        </div>
      )}

      <TransactionDetailModal transaction={inspectTx} onClose={() => setInspectTx(null)} />
    </div>
  );
};
