import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, LayoutGrid, List, Network, Plus, RefreshCw, Search, Wallet } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { ChiefManagerEntity } from '../../types';

export const ChiefManagerManagePage: React.FC = () => {
  const { chiefManagers, toggleChiefManagerStatus, pushToast } = usePartner();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedManager, setSelectedManager] = useState<ChiefManagerEntity | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chiefManagers.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    );
  }, [chiefManagers, search]);

  const activeCount = chiefManagers.filter((m) => m.status === 'Active').length;
  const inactiveCount = chiefManagers.length - activeCount;

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Manager Management</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Manage Commerce Partner &amp; Manager desks under your Chief hierarchy
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Active <span className="ml-1.5 font-extrabold text-emerald-600">{activeCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Inactive <span className="ml-1.5 font-extrabold text-rose-600">{inactiveCount}</span>
          </div>
          <Button type="button" variant="primary" onClick={() => navigate('/chief/manager/add')} className="rounded-xl h-10 px-4">
            <Plus className="w-4 h-4" />
            <span>Add Manager</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search Manager by name or email..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Managers Synced' })}
            className="h-10 w-10 !px-0 rounded-xl shrink-0"
            aria-label="Refresh managers"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <div className="inline-flex rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-2 rounded-lg ${viewMode === 'table' ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3.5 px-4">Manager</th>
                <th className="py-3.5 px-4 text-right">Available Limit</th>
                <th className="py-3.5 px-4 text-right">Exposure</th>
                <th className="py-3.5 px-4 text-right">Net Current Balance</th>
                <th className="py-3.5 px-4 text-center">Hierarchy</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {paged.map((m) => (
                <tr key={m.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white font-bold text-[12px] flex items-center justify-center shrink-0">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-[var(--color-text-main)]">{m.name}</div>
                        <div className="text-[11.5px] text-[var(--color-text-muted)]">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                    {m.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    {m.exposure.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold tabular-nums">
                    {m.netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedManager(m)}
                      className="text-[#1d4ed8] font-semibold hover:underline"
                    >
                      View
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={m.status === 'Active'}
                      onClick={() => toggleChiefManagerStatus(m.id)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        m.status === 'Active' ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate('/chief/limit')}
                        title="Wallet & Limits"
                        className="p-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[#1d4ed8]"
                      >
                        <Wallet className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedManager(m)}
                        title="View Hierarchy"
                        className="p-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Network className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedManager(m)}
                        title="Inspect Rates"
                        className="p-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paged.map((m) => (
            <div key={m.id} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <div className="font-bold text-[15px]">{m.name}</div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  {m.status}
                </span>
              </div>
              <div className="text-[12px] text-[var(--color-text-muted)] mb-3">{m.email}</div>
              <div className="grid grid-cols-3 gap-2 text-center bg-[var(--color-bg-surface)] rounded-xl p-2.5 text-[11.5px]">
                <div>
                  <div className="text-[var(--color-text-muted)]">Available</div>
                  <div className="font-bold">₹{m.availableLimit.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-[var(--color-text-muted)]">Exposure</div>
                  <div className="font-bold">₹{m.exposure.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-[var(--color-text-muted)]">Net</div>
                  <div className="font-bold">₹{m.netBalance.toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PaginationBar
        total={filtered.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      <Modal
        open={Boolean(selectedManager)}
        onClose={() => setSelectedManager(null)}
        title={selectedManager?.name || ''}
        subtitle={selectedManager?.email || ''}
      >
        {selectedManager && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
              <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Commission Rates</div>
              <div className="mt-1">
                P2P: {selectedManager.rates.p2pPayin}% / {selectedManager.rates.p2pPayout}% / {selectedManager.rates.p2pFtt}%
              </div>
              <div>
                P2A: {selectedManager.rates.p2aPayin}% / {selectedManager.rates.p2aPayout}% / {selectedManager.rates.p2aFtt}%
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedManager(null)}>Close</Button>
              <Button type="button" variant="primary" onClick={() => { setSelectedManager(null); navigate('/chief/limit'); }}>
                Adjust Limits
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
