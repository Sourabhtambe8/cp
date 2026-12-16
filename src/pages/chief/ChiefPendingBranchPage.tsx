import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, LayoutGrid, List, Search, X } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';

export const ChiefPendingBranchPage: React.FC = () => {
  const { pendingBranchRequests, resolvePendingBranch } = usePartner();

  const [statusTab, setStatusTab] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'All Dates' | 'Today' | 'This Week' | 'This Month'>('All Dates');
  const [sourceFilter, setSourceFilter] = useState<'All Sources' | 'Promo' | 'Direct' | 'Head Affiliated'>('All Sources');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pendingBranchRequests.filter((r) => {
      if (r.status !== statusTab) return false;
      if (sourceFilter !== 'All Sources' && r.source !== sourceFilter) return false;
      if (q && !r.branchName.toLowerCase().includes(q) && !r.headName.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pendingBranchRequests, search, sourceFilter, statusTab]);

  const handleClear = () => {
    setSearch('');
    setDateFilter('All Dates');
    setSourceFilter('All Sources');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Pending Branch Approval</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Review and approve auto-registered branch onboarding requests by source
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[12px] font-bold">
            Total Requests: {pendingBranchRequests.length}
          </span>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-border)] mb-4">
          <div className="flex items-center gap-2">
            {(['Pending', 'Approved', 'Rejected'] as const).map((tab) => {
              const cnt = pendingBranchRequests.filter((r) => r.status === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`px-3.5 py-1.5 rounded-xl text-[12.5px] font-bold border transition-colors inline-flex items-center gap-1.5 ${
                    statusTab === tab
                      ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                      : 'bg-[var(--color-bg-surface)] text-[var(--color-text-body)] border-[var(--color-border)]'
                  }`}
                >
                  <span>{tab}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10.5px] ${statusTab === tab ? 'bg-white/20 text-white' : 'bg-[var(--color-bg-card)]'}`}>
                    {cnt}
                  </span>
                </button>
              );
            })}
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

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search branch, head, or email..."
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
          >
            {(['All Dates', 'Today', 'This Week', 'This Month'] as const).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
          >
            {(['All Sources', 'Promo', 'Direct', 'Head Affiliated'] as const).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Button type="button" variant="secondary" onClick={handleClear} className="h-9 px-3 rounded-xl">
            Clear Filters
          </Button>
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-surface)]">
            <CheckCircle2 className="w-9 h-9 text-[var(--color-text-muted)] mx-auto mb-2 opacity-60" />
            <div className="text-[14px] font-bold text-[var(--color-text-main)]">No {statusTab.toLowerCase()} requests found</div>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                  <th className="py-3 px-3">Branch</th>
                  <th className="py-3 px-3">Head</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Domain</th>
                  <th className="py-3 px-3 text-right">Requested Limit</th>
                  <th className="py-3 px-3">Requested At</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3 px-3">
                      <div className="font-bold text-[var(--color-text-main)]">{r.branchName}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">{r.email}</div>
                    </td>
                    <td className="py-3 px-3 font-medium">{r.headName}</td>
                    <td className="py-3 px-3">
                      <Badge tone="info">{r.source}</Badge>
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px]">{r.domain}</td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums">₹{r.requestedLimit.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 whitespace-nowrap text-[12px]">{formatDateTime(r.requestedAt)}</td>
                    <td className="py-3 px-3">
                      <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {r.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => resolvePendingBranch(r.id, 'Approved')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => resolvePendingBranch(r.id, 'Rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold hover:bg-rose-100"
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11.5px] text-[var(--color-text-muted)]">Resolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
