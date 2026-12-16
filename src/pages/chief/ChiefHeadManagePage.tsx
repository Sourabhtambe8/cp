import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coins, Edit2, LayoutGrid, List, Plus, RefreshCw, Search, User, Wallet } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { CopyButton } from '../../components/common/CopyButton';
import { ChiefHeadEntity } from '../../types';

export const ChiefHeadManagePage: React.FC = () => {
  const {
    chiefHeads,
    toggleChiefHeadStatus,
    toggleChiefHeadPromo,
    generateHeadPromoCode,
    pushToast,
  } = usePartner();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedHead, setSelectedHead] = useState<ChiefHeadEntity | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chiefHeads.filter(
      (h) => !q || h.name.toLowerCase().includes(q) || h.email.toLowerCase().includes(q)
    );
  }, [chiefHeads, search]);

  const activeCount = chiefHeads.filter((h) => h.status === 'Active').length;
  const inactiveCount = chiefHeads.length - activeCount;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Heads Management</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">Manage and monitor all Head accounts</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Active <span className="ml-1.5 font-extrabold text-emerald-600">{activeCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-semibold">
            Inactive <span className="ml-1.5 font-extrabold text-rose-600">{inactiveCount}</span>
          </div>
          <Button type="button" variant="primary" onClick={() => navigate('/chief/head/add')} className="rounded-xl h-10 px-4">
            <Plus className="w-4 h-4" />
            <span>Add Head</span>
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
            placeholder="Search Head by name..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Heads List Refreshed' })}
            className="h-10 w-10 !px-0 rounded-xl shrink-0"
            aria-label="Refresh heads"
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
                <th className="py-3.5 px-4">Head</th>
                <th className="py-3.5 px-3 text-center">Hierarchy</th>
                <th className="py-3.5 px-3 text-center">Flow Type</th>
                <th className="py-3.5 px-3 text-right">Available Limit</th>
                <th className="py-3.5 px-3 text-right">Exposure</th>
                <th className="py-3.5 px-3 text-right">Net Balance</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-3 text-center">Promo Status</th>
                <th className="py-3.5 px-3 text-right">Actions</th>
                <th className="py-3.5 px-4 text-right">Promo Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[13px]">
              {paged.map((h) => (
                <tr key={h.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#1d4ed8] text-white font-bold text-[12px] flex items-center justify-center shrink-0">
                        {h.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-[var(--color-text-main)] whitespace-nowrap">{h.name}</div>
                        <div className="text-[11px] text-[var(--color-text-muted)]">{h.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedHead(h)}
                      className="text-[#1d4ed8] font-semibold hover:underline"
                    >
                      View
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[11px] font-bold uppercase">
                      {h.flowType}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tabular-nums">
                    {h.availableLimit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-3 text-right tabular-nums">
                    {h.exposure.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold tabular-nums">
                    {h.netBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={h.status === 'Active'}
                      onClick={() => toggleChiefHeadStatus(h.id)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        h.status === 'Active' ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={h.promoStatus}
                      onClick={() => toggleChiefHeadPromo(h.id)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        h.promoStatus ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedHead(h)}
                        title="Profile & Rates"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <User className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedHead(h)}
                        title="Edit Head"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/chief/limit')}
                        title="Balance & Limits"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[#1d4ed8]"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => pushToast({ type: 'info', title: 'Currency Override', description: `INR override settings inspected for ${h.name}.` })}
                        title="Currency Override"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Coins className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {h.promoCode ? (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-[var(--color-bg-surface)] border border-[var(--color-border)] font-mono text-[11.5px] font-bold">
                          {h.promoCode}
                        </span>
                        <CopyButton value={h.promoCode} label="Copy promo" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => generateHeadPromoCode(h.id)}
                        className="px-3 py-1 rounded-lg bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[11.5px] font-bold hover:bg-indigo-100"
                      >
                        Generate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paged.map((h) => (
            <div key={h.id} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
              <div className="flex items-center justify-between">
                <div className="font-bold text-[15px]">{h.name}</div>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] text-[11px] font-bold">
                  {h.flowType}
                </span>
              </div>
              <div className="text-[12px] text-[var(--color-text-muted)] mt-1">{h.email}</div>
              <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex justify-between text-[12.5px]">
                <span>Net Balance</span>
                <strong className="tabular-nums">₹{h.netBalance.toLocaleString('en-IN')}</strong>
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
        open={Boolean(selectedHead)}
        onClose={() => setSelectedHead(null)}
        title={selectedHead?.name || ''}
        subtitle={`${selectedHead?.email || ''} · Flow: ${selectedHead?.flowType || ''}`}
      >
        {selectedHead && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Available Limit</div>
                <div className="text-[16px] font-bold mt-1">₹{selectedHead.availableLimit.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Net Balance</div>
                <div className="text-[16px] font-bold mt-1">₹{selectedHead.netBalance.toLocaleString('en-IN')}</div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
              <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Rates</div>
              <div className="mt-1">
                P2P: {selectedHead.rates.p2pPayin}% / {selectedHead.rates.p2pPayout}% / {selectedHead.rates.p2pFtt}%
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelectedHead(null)}>Close</Button>
              <Button type="button" variant="primary" onClick={() => { setSelectedHead(null); navigate('/chief/limit'); }}>
                Manage Limits
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
