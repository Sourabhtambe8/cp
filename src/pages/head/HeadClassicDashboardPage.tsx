import React, { useEffect, useState } from 'react';
import { Banknote, Landmark } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';

export const HeadClassicDashboardPage: React.FC = () => {
  const { transactions, pushToast } = usePartner();
  const [intervalSec, setIntervalSec] = useState<string>('');

  useEffect(() => {
    if (!intervalSec) return;
    const ms = Number(intervalSec) * 1000;
    const id = window.setInterval(() => {
      pushToast({ type: 'info', title: 'Queue Auto-Refreshed', description: `Interval ${intervalSec}s synced.` });
    }, ms);
    return () => window.clearInterval(id);
  }, [intervalSec, pushToast]);

  const payins = transactions.filter((t) => t.type === 'PAYIN' && t.reviewStatus === 'Pending');
  const payouts = transactions.filter((t) => t.type === 'PAYOUT' && t.reviewStatus === 'Pending');

  return (
    <div className="flex flex-col gap-5">
      {/* Header matching step_166_shot_2_head_old_dashboard.png */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Financial Dashboard</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Monitor payins, payouts and transaction analytics in real-time
          </p>
        </div>

        <div className="flex items-center gap-2 text-[12.5px]">
          <span className="font-semibold text-[var(--color-text-muted)]">Auto Refresh :</span>
          <select
            value={intervalSec}
            onChange={(e) => setIntervalSec(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
          >
            <option value="">Select interval</option>
            <option value="10">10 sec</option>
            <option value="20">20 sec</option>
            <option value="30">30 sec</option>
            <option value="60">60 sec</option>
          </select>
        </div>
      </div>

      {/* 2 Side-by-Side Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card min-h-[420px] flex flex-col">
          <div className="px-5 py-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold text-[var(--color-text-main)]">Pay In</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
                {payins.length}
              </span>
            </div>
            <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">Awaiting approval for payins</div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center">
            {payins.length === 0 ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-[#1d4ed8] mx-auto flex items-center justify-center mb-3">
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="text-[14px] font-bold">No Pending Transactions</div>
                <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">All payins are completed</div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 self-stretch">
                {payins.slice(0, 6).map((p) => (
                  <div key={p.id} className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between">
                    <div>
                      <div className="text-[13px] font-bold text-[#1d4ed8]">{p.displayId}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{p.portalName} · {p.utr}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold tabular-nums">₹{p.amount.toLocaleString('en-IN')}</div>
                      <Badge tone={statusTone(p.reviewStatus)}>{p.reviewStatus}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card min-h-[420px] flex flex-col">
          <div className="px-5 py-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold text-[var(--color-text-main)]">Pay Out</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
                {payouts.length}
              </span>
            </div>
            <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">Awaiting approval for payout requests</div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center">
            {payouts.length === 0 ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-[#1d4ed8] mx-auto flex items-center justify-center mb-3">
                  <Banknote className="w-5 h-5" />
                </div>
                <div className="text-[14px] font-bold">No Pending Payouts</div>
                <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                  All payout requests are processed
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 self-stretch">
                {payouts.slice(0, 6).map((p) => (
                  <div key={p.id} className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between">
                    <div>
                      <div className="text-[13px] font-bold text-[#1d4ed8]">{p.displayId}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{p.portalName} · {p.paymentMode}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold tabular-nums">₹{p.amount.toLocaleString('en-IN')}</div>
                      <Badge tone={statusTone(p.reviewStatus)}>{p.reviewStatus}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
