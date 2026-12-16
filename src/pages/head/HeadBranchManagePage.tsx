import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, List, Plus, Search, Store } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';

export const HeadBranchManagePage: React.FC = () => {
  const { activeAccount, branches, toggleBranchStatus } = usePartner();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Show realistic empty state for Demo Head unless branches created, or filtered list
  const displayedBranches = useMemo(() => {
    const base = activeAccount.email.toLowerCase() === 'hd@demo.com' ? branches.filter((b) => b.id !== 'br-01') : branches;
    const q = search.trim().toLowerCase();
    return base.filter((b) => !q || b.fullName.toLowerCase().includes(q) || b.email.toLowerCase().includes(q));
  }, [activeAccount.email, branches, search]);

  const activeCount = displayedBranches.filter((b) => b.status === 'Active').length;
  const inactiveCount = displayedBranches.length - activeCount;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Branch Management</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">Manage and monitor all Branch accounts</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Active: <span className="ml-1 font-extrabold text-emerald-600">{activeCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Inactive: <span className="ml-1 font-extrabold text-rose-600">{inactiveCount}</span>
          </div>
          <Button type="button" variant="primary" onClick={() => navigate('/head/branch/add')} className="rounded-xl h-10 px-4">
            <Plus className="w-4 h-4" />
            <span>Add Branch</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Branch by name or email..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
          />
        </div>
        <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-lg ${viewMode === 'table' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {displayedBranches.length === 0 ? (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-16 text-center shadow-card">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#1d4ed8] mx-auto flex items-center justify-center mb-3">
            <Store className="w-5 h-5" />
          </div>
          <div className="text-[15.5px] font-bold text-[var(--color-text-main)]">No Branch Accounts Found</div>
          <div className="text-[12.5px] text-[var(--color-text-muted)] mt-1 mb-4">
            Get started by creating your first Branch account
          </div>
          <Button type="button" variant="primary" onClick={() => navigate('/head/branch/add')} className="rounded-xl px-5 h-10">
            Create First Branch
          </Button>
        </div>
      ) : (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                <th className="py-3.5 px-4">Branch</th>
                <th className="py-3.5 px-4">P2P Rates</th>
                <th className="py-3.5 px-4 text-right">Available Limit</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {displayedBranches.map((b) => (
                <tr key={b.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3.5 px-4">
                    <div className="font-bold">{b.fullName}</div>
                    <div className="text-[11.5px] text-[var(--color-text-muted)]">{b.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    {b.p2pEnabled ? `${b.rates.p2pPayin}% / ${b.rates.p2pPayout}% / ${b.rates.p2pFtt}%` : 'Off'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold tabular-nums">
                    ₹{b.availableLimit.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={b.status === 'Active'}
                      onClick={() => toggleBranchStatus(b.id)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        b.status === 'Active' ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
