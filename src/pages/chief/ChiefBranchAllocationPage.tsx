import React, { useState } from 'react';
import { AlertTriangle, GitBranch, Globe, RefreshCw } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';

export const ChiefBranchAllocationPage: React.FC = () => {
  const { chiefHeads, pushToast } = usePartner();
  const [selectedDomain, setSelectedDomain] = useState('lazerpay.online');

  const isConflicting = selectedDomain.trim().toLowerCase() === 'lazerpay.online';

  return (
    <div className="flex flex-col gap-5 max-w-[1060px]">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Branch Distribution</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Allocate auto branches across whitelisted merchant domains and assigned heads
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Eligibility Re-checked', description: `Checked domain: ${selectedDomain}` })}
            className="rounded-xl h-9 px-3.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Check Domain Eligibility</span>
          </Button>
        </div>

        <div className="mb-4 max-w-sm">
          <label className="block text-[12px] font-semibold mb-1.5">Target Allocation Domain</label>
          <div className="relative">
            <Globe className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
        </div>

        {isConflicting ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 dark:bg-amber-950/25 p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[15px] font-bold text-amber-900 dark:text-amber-200">
                Not eligible: Some domains are already used by other chiefs
              </div>
              <p className="text-[13px] text-amber-800 dark:text-amber-300 mt-1">
                Conflicting domains: <strong className="font-mono">lazerpay.online</strong>
              </p>
              <p className="text-[12px] text-amber-700 dark:text-amber-400 mt-1.5">
                Assign a dedicated unshared merchant domain or request multi-chief domain clearance from platform operations.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <GitBranch className="w-5 h-5 text-emerald-700" />
              <div>
                <div className="text-[14px] font-bold text-emerald-900">Domain Eligible for Branch Distribution</div>
                <div className="text-[12px] text-emerald-700">
                  {chiefHeads.length} active Head pools available for {selectedDomain}
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={() => pushToast({ type: 'success', title: 'Distribution Saved', description: `${selectedDomain} linked to active heads.` })}
            >
              Allocate Pool
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
