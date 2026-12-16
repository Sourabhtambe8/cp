import React from 'react';
import { AlertCircle, ArrowLeftRight, Calendar, Lock, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

export const HeadCurrencyOverridePage: React.FC = () => {
  const { pushToast } = usePartner();

  return (
    <div className="flex flex-col gap-5 max-w-[1200px]">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        {/* Header matching step_175_shot_2_head_override_currency.png */}
        <div className="flex flex-wrap items-center gap-3 mb-1.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
          <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Currency Override</h1>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[12px] font-bold">
            <Lock className="w-3.5 h-3.5" />
            Edit disabled
          </span>
          <button
            type="button"
            onClick={() => pushToast({ type: 'info', title: 'Live Overrides Active', description: 'INR pool multiplier is locked at 1.00 by Chief.' })}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-semibold hover:bg-[var(--color-hover)]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1d4ed8]" />
            <span>Live Overrides</span>
          </button>
        </div>

        <p className="text-[12.5px] text-[var(--color-text-muted)] mb-5">
          Manage custom payin and payout exchange rate multipliers applied directly against chief liquidity pools.
        </p>

        {/* Access Restricted Banner */}
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-start gap-3 mb-6">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="text-[13px] font-bold text-rose-800">Access restricted</div>
            <div className="text-[12.5px] text-rose-700 mt-0.5">
              Currency rate editing is disabled for this entity. Contact your administrator to enable override access.
            </div>
          </div>
        </div>

        {/* 4-column Table */}
        <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                <th className="py-3 px-4">Currency Asset &amp; Chief Liquidity</th>
                <th className="py-3 px-4">Overridden Multipliers</th>
                <th className="py-3 px-4">Effective Schedule</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              <tr>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[11.5px] font-bold">
                      INR
                    </span>
                    <span className="font-bold text-[var(--color-text-main)]">INR</span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                    <div>
                      <div className="text-[10.5px] font-bold uppercase text-[var(--color-text-muted)] mb-1">
                        Payin Rate
                      </div>
                      <input
                        type="text"
                        disabled
                        value="=  1"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[var(--color-text-muted)] font-semibold cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <div className="text-[10.5px] font-bold uppercase text-[var(--color-text-muted)] mb-1">
                        Payout Rate
                      </div>
                      <input
                        type="text"
                        disabled
                        value="=  1"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[var(--color-text-muted)] font-semibold cursor-not-allowed"
                      />
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="text-[10.5px] font-bold uppercase text-[var(--color-text-muted)] mb-1">
                    Effective From
                  </div>
                  <div className="h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] inline-flex items-center gap-2 text-[12.5px] text-[var(--color-text-muted)]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>2026-12-16T12:21:24</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right text-[12px] text-[var(--color-text-muted)]">Locked</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
          <ShieldCheck className="w-4 h-4 text-[#1d4ed8]" />
          <span>Overrides require multi-party approval before execution window triggers.</span>
        </div>
      </div>
    </div>
  );
};
