import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Recycle, RotateCcw } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';

export const HeadRecycleManagePage: React.FC = () => {
  const { headInventory, restoreHeadInventory } = usePartner();
  const [currencyFilter, setCurrencyFilter] = useState<'ALL' | 'INR'>('INR');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'BANK' | 'UPI'>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const deletedItems = useMemo(
    () =>
      headInventory.filter((item) => {
        if (item.status !== 'Deleted') return false;
        if (currencyFilter !== 'ALL' && item.currency !== currencyFilter) return false;
        if (modeFilter === 'UPI' && item.mode !== 'UPI') return false;
        if (modeFilter === 'BANK' && item.mode === 'UPI') return false;
        return true;
      }),
    [currencyFilter, headInventory, modeFilter]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Recycle Management</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Restore archived or soft-deleted bank accounts and UPI VPAs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value as 'ALL' | 'INR')}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="INR">INR</option>
              <option value="ALL">All Currencies</option>
            </select>
            <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-0.5">
              {(['ALL', 'BANK', 'UPI'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter(m)}
                  className={`px-3 py-1 rounded-lg text-[12px] font-bold ${
                    modeFilter === m ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg ${viewMode === 'table' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-[14px] font-bold text-[var(--color-text-main)] mb-3">
          Recycle Banks ({deletedItems.length} deleted)
        </div>

        {deletedItems.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-surface)]">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] mx-auto flex items-center justify-center mb-3">
              <Recycle className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="text-[14.5px] font-bold">No deleted banks found</div>
            <div className="text-[12.5px] text-[var(--color-text-muted)] mt-1">
              There are no banks in the recycle bin.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deletedItems.map((item) => (
              <div key={item.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[13.5px]">{item.accountOrVpa}</div>
                  <div className="text-[12px] text-[var(--color-text-muted)]">
                    {item.holderName} · {item.mode}
                  </div>
                </div>
                <Button type="button" variant="secondary" onClick={() => restoreHeadInventory(item.id)} className="h-8 px-3 rounded-lg">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
