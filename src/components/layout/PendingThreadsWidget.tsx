import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Search, Send, X } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../common/Badge';
import { formatCompactCurrency } from '../../utils/formatters';

export const PendingThreadsWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'PAYIN' | 'PAYOUT'>('PAYIN');
  const { threads } = usePartner();
  const navigate = useNavigate();

  const unresolved = useMemo(
    () =>
      threads.filter(
        (t) =>
          t.status === 'Pending' &&
          t.type === typeFilter &&
          (!search.trim() ||
            t.threadCode.toLowerCase().includes(search.toLowerCase()) ||
            t.portalName.toLowerCase().includes(search.toLowerCase()) ||
            t.queryMessage.toLowerCase().includes(search.toLowerCase()))
      ),
    [search, threads, typeFilter]
  );

  const totalPending = useMemo(() => threads.filter((t) => t.status === 'Pending').length, [threads]);

  return (
    <>
      {/* Floating blue action button matching step_24_shot_1.png bottom right */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open pending threads"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-2xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
      >
        <Send className="w-5 h-5" />
        {totalPending > 0 && (
          <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[380px] h-full bg-[var(--color-bg-card)] border-l border-[var(--color-border)] shadow-modal flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <div>
                <h2 className="text-[16px] font-bold text-[var(--color-text-main)]">Pending Threads</h2>
                <p className="text-[11.5px] text-[var(--color-text-muted)] mt-0.5 flex items-center gap-1.5">
                  Unresolved threads ·{' '}
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Pending Threads"
                className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex flex-col gap-3 flex-1 overflow-y-auto">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Anything"
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['PAYIN', 'PAYOUT'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTypeFilter(tab)}
                    className={`h-8 rounded-lg text-[11.5px] font-bold transition-colors ${
                      typeFilter === tab
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-[var(--color-bg-surface)] text-[var(--color-text-muted)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {unresolved.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-14 text-center">
                  <div className="text-4xl mb-2">📭</div>
                  <h3 className="text-[14px] font-bold text-[var(--color-text-main)]">No Pending Threads</h3>
                  <p className="text-[12px] text-[var(--color-text-muted)] mt-1">
                    Everything looks resolved.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {unresolved.map((thr) => (
                    <div
                      key={thr.id}
                      onClick={() => {
                        setOpen(false);
                        navigate(`/commerce-partner/chat?thread=${thr.threadCode}`);
                      }}
                      className="p-3 rounded-xl border border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-900 cursor-pointer hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-bold text-[var(--color-text-main)]">
                          {thr.threadCode} · {thr.portalName}
                        </span>
                        <Badge tone={statusTone(thr.status)}>{thr.status}</Badge>
                      </div>
                      <p className="text-[12px] text-[var(--color-text-body)] mt-1">{thr.queryMessage}</p>
                      <div className="flex items-center justify-between mt-2 text-[11px] text-[var(--color-text-muted)]">
                        <span>{formatCompactCurrency(thr.amount, thr.currency)} · {thr.ageLabel}</span>
                        <span className="inline-flex items-center gap-1 text-[#1d4ed8] font-semibold">
                          <MessageSquare className="w-3 h-3" /> Open Chat
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
