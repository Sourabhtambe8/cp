import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Coins,
  Edit2,
  LayoutGrid,
  List,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { CopyButton } from '../../components/common/CopyButton';
import { ChiefHeadEntity } from '../../types';

export const ChiefHeadManagePage: React.FC = () => {
  const {
    activeAccount,
    chiefHeads,
    branches,
    toggleChiefHeadStatus,
    toggleChiefHeadPromo,
    generateHeadPromoCode,
    updateChiefHead,
    allocateEntityLimit,
    pushToast,
  } = usePartner();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Live Modals matching step_257_shot_1 through step_257_shot_5
  const [hierarchyTarget, setHierarchyTarget] = useState<ChiefHeadEntity | null>(null);
  const [profileTarget, setProfileTarget] = useState<ChiefHeadEntity | null>(null);
  const [overrideTarget, setOverrideTarget] = useState<ChiefHeadEntity | null>(null);

  const [editTarget, setEditTarget] = useState<ChiefHeadEntity | null>(null);
  const [editName, setEditName] = useState('');
  const [editInfo, setEditInfo] = useState('');
  const [editPayout, setEditPayout] = useState(true);
  const [editCreditReq, setEditCreditReq] = useState(true);
  const [editP2p, setEditP2p] = useState(true);
  const [editP2a, setEditP2a] = useState(true);
  const [editP2pPayin, setEditP2pPayin] = useState('0');
  const [editP2pPayout, setEditP2pPayout] = useState('0');
  const [editP2pFtt, setEditP2pFtt] = useState('0');
  const [editP2aPayin, setEditP2aPayin] = useState('0');
  const [editP2aPayout, setEditP2aPayout] = useState('0');
  const [editP2aFtt, setEditP2aFtt] = useState('0');

  const [walletTarget, setWalletTarget] = useState<ChiefHeadEntity | null>(null);
  const [walletAmount, setWalletAmount] = useState('');
  const [walletRemarks, setWalletRemarks] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chiefHeads.filter(
      (h) => !q || h.name.toLowerCase().includes(q) || h.email.toLowerCase().includes(q)
    );
  }, [chiefHeads, search]);

  const activeCount = chiefHeads.filter((h) => h.status === 'Active').length;
  const inactiveCount = chiefHeads.length - activeCount;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const max = activeAccount.rates;

  const openEdit = (h: ChiefHeadEntity) => {
    setEditTarget(h);
    setEditName(h.name);
    setEditInfo(h.additionalInfo || '');
    setEditPayout(h.payoutEnabled);
    setEditCreditReq(h.creditRequests);
    setEditP2p(h.p2pEnabled);
    setEditP2a(h.p2aEnabled);
    setEditP2pPayin(String(h.rates.p2pPayin));
    setEditP2pPayout(String(h.rates.p2pPayout));
    setEditP2pFtt(String(h.rates.p2pFtt));
    setEditP2aPayin(String(h.rates.p2aPayin));
    setEditP2aPayout(String(h.rates.p2aPayout));
    setEditP2aFtt(String(h.rates.p2aFtt));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateChiefHead(editTarget.id, {
      name: editName.trim() || editTarget.name,
      additionalInfo: editInfo.trim(),
      payoutEnabled: editPayout,
      creditRequests: editCreditReq,
      p2pEnabled: editP2p,
      p2aEnabled: editP2a,
      rates: {
        p2pPayin: Number(editP2pPayin) || 0,
        p2pPayout: Number(editP2pPayout) || 0,
        p2pFtt: Number(editP2pFtt) || 0,
        p2aPayin: Number(editP2aPayin) || 0,
        p2aPayout: Number(editP2aPayout) || 0,
        p2aFtt: Number(editP2aFtt) || 0,
      },
    });
    setEditTarget(null);
  };

  const handleWalletAction = (action: 'Credit' | 'Debit') => {
    if (!walletTarget) return;
    const amt = Number(walletAmount);
    if (!amt || Number.isNaN(amt) || amt <= 0) {
      pushToast({ type: 'error', title: 'Enter valid amount' });
      return;
    }
    allocateEntityLimit('Head', walletTarget.id, action, amt, walletRemarks);
    setWalletAmount('');
    setWalletRemarks('');
    setWalletTarget(null);
  };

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
                      onClick={() => setHierarchyTarget(h)}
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
                        onClick={() => setProfileTarget(h)}
                        title="Manage Head Users"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <User className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(h)}
                        title="Edit Entity Compart"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWalletTarget(h);
                          setWalletAmount('');
                          setWalletRemarks('');
                        }}
                        title="Wallet & Limit Allocation"
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[#1d4ed8]"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverrideTarget(h)}
                        title="Override Currency"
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

      {/* Modal 1: Hierarchy Management matching step_257_shot_1_head_manage_hierarchy.png */}
      <Modal
        open={Boolean(hierarchyTarget)}
        onClose={() => setHierarchyTarget(null)}
        title="Hierarchy Management"
        subtitle={hierarchyTarget?.name}
      >
        {hierarchyTarget && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-[13px] font-bold">
              <span>Branches</span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[11.5px]">
                {hierarchyTarget.id === 'head-02' ? branches.length : 0}
              </span>
            </div>
            {hierarchyTarget.id === 'head-02' && branches.length > 0 ? (
              <div className="flex flex-col gap-2">
                {branches.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex justify-between">
                    <div>
                      <div className="font-bold text-[13px]">{b.fullName}</div>
                      <div className="text-[11.5px] text-[var(--color-text-muted)]">{b.email}</div>
                    </div>
                    <Badge tone="success">{b.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                <div className="text-[13.5px] font-bold text-[var(--color-text-main)]">No Branches found</div>
                <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">Nothing is assigned here yet.</div>
              </div>
            )}
            <div className="flex justify-end">
              <Button type="button" variant="secondary" onClick={() => setHierarchyTarget(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 2: Manage Head Users matching step_257_shot_2_head_manage_profile.png */}
      <Modal
        open={Boolean(profileTarget)}
        onClose={() => setProfileTarget(null)}
        title="Manage Head Users"
        subtitle="Manage head user accounts and permissions"
        maxWidthClass="max-w-2xl"
      >
        {profileTarget && (
          <div className="flex flex-col gap-4">
            <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Mobile</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-3 px-3 font-bold">{profileTarget.name}</td>
                    <td className="py-3 px-3">{profileTarget.email}</td>
                    <td className="py-3 px-3 text-[var(--color-text-muted)]">N/A</td>
                    <td className="py-3 px-3"><Badge tone="success">{profileTarget.status}</Badge></td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileTarget(null);
                          openEdit(profileTarget);
                        }}
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="secondary" onClick={() => setProfileTarget(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 3: Edit Entity Compart matching step_257_shot_3_head_manage_edit.png */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Entity Compart"
        subtitle={editTarget?.name}
        maxWidthClass="max-w-2xl"
      >
        {editTarget && (
          <form onSubmit={handleSaveEdit} className="flex flex-col gap-4 max-h-[72vh] overflow-y-auto pr-1">
            <div className="flex items-center gap-2">
              <Badge tone={editTarget.status === 'Active' ? 'success' : 'neutral'}>{editTarget.status}</Badge>
              <span className="text-[12px] text-[var(--color-text-muted)]">Entity Details · Basic identification values</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Username</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Info</label>
                <input
                  type="text"
                  value={editInfo}
                  onChange={(e) => setEditInfo(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                />
              </div>
            </div>

            <div>
              <div className="text-[12.5px] font-bold mb-2">Access &amp; Features</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Payout', desc: 'Allow payouts', val: editPayout, set: setEditPayout },
                  { label: 'Credit Requests', desc: 'Allow credit requests', val: editCreditReq, set: setEditCreditReq },
                  { label: 'P2P', desc: 'Enable P2P commissions', val: editP2p, set: setEditP2p },
                  { label: 'P2A', desc: 'Enable P2A commissions', val: editP2a, set: setEditP2a },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-3 py-2.5 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[12.5px] font-bold">{t.label}</div>
                      <div className="text-[10.5px] text-[var(--color-text-muted)]">{t.desc}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={t.val}
                      onClick={() => t.set(!t.val)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        t.val ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[12.5px] font-bold mb-2">Commission Rates</div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[
                  { label: 'Payin %', val: editP2pPayin, set: setEditP2pPayin, cap: max.p2pPayin },
                  { label: 'Payout %', val: editP2pPayout, set: setEditP2pPayout, cap: max.p2pPayout },
                  { label: 'FTT %', val: editP2pFtt, set: setEditP2pFtt, cap: max.p2pFtt },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-[11px] font-semibold mb-1">P2P {f.label}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                    />
                    <div className="text-[10.5px] font-semibold text-[#1d4ed8] mt-0.5">Max {f.cap}%</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'PA Payin %', val: editP2aPayin, set: setEditP2aPayin, cap: max.p2aPayin },
                  { label: 'PA Payout %', val: editP2aPayout, set: setEditP2aPayout, cap: max.p2aPayout },
                  { label: 'PA FTT %', val: editP2aFtt, set: setEditP2aFtt, cap: max.p2aFtt },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-[11px] font-semibold mb-1">{f.label}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                    />
                    <div className="text-[10.5px] font-semibold text-[#1d4ed8] mt-0.5">Max {f.cap}%</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--color-text-muted)]">
                <ShieldCheck className="w-4 h-4 text-[#1d4ed8]" />
                Changes require entity-level authorization
              </span>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal 4: Limit Allocation & Pending Requests matching step_257_shot_4_head_manage_wallet.png */}
      <Modal
        open={Boolean(walletTarget)}
        onClose={() => setWalletTarget(null)}
        title="Limit Allocation & Pending Requests"
        subtitle="Configure ledger thresholds, allocate liquidity & review peer custodial requests"
        maxWidthClass="max-w-3xl"
      >
        {walletTarget && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 flex flex-col gap-3">
              <div className="text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                Add New Limit
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11.5px]">
                <div className="p-2.5 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                  <div className="text-[var(--color-text-muted)]">CREDITED</div>
                  <div className="font-bold mt-0.5">₹10,000</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                  <div className="text-[var(--color-text-muted)]">RECOVERABLE</div>
                  <div className="font-bold mt-0.5">₹10,000</div>
                </div>
                <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200">
                  <div className="text-[#1d4ed8] font-semibold">CURRENT LIMIT</div>
                  <div className="font-bold text-[#1d4ed8] mt-0.5">₹{walletTarget.availableLimit.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Transaction Amount (INR)</label>
                <input
                  type="number"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px] font-semibold"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1000, 5000, 10000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setWalletAmount(String(v))}
                      className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[11.5px] font-semibold hover:bg-[var(--color-hover)]"
                    >
                      +{v.toLocaleString('en-IN')}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setWalletAmount(String(activeAccount.totalLimit))}
                    className="px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-[#1d4ed8] text-[11.5px] font-semibold"
                  >
                    Max Limit
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11.5px] font-semibold mb-1">
                  <span>Remarks (optional)</span>
                  <span className="text-[var(--color-text-muted)]">{walletRemarks.length}/500</span>
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={walletRemarks}
                  onChange={(e) => setWalletRemarks(e.target.value)}
                  placeholder="Add notes for allocation..."
                  className="w-full p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={() => { setWalletAmount(''); setWalletRemarks(''); }}>
                  Reset
                </Button>
                <Button type="button" variant="danger" onClick={() => handleWalletAction('Debit')}>
                  Debit
                </Button>
                <Button type="button" variant="primary" onClick={() => handleWalletAction('Credit')}>
                  Credit Limit
                </Button>
              </div>
            </div>

            <div className="md:col-span-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[13.5px]">Pending Requests</span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] text-[11px] font-bold">
                    0 Pending
                  </span>
                </div>
                <div className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                  Dual-custody verification required
                </div>
              </div>
              <div className="py-12 text-center text-[12.5px] text-[var(--color-text-muted)]">
                No pending requests
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 5: Override Currency matching step_257_shot_5_head_manage_currency_override.png */}
      <Modal
        open={Boolean(overrideTarget)}
        onClose={() => setOverrideTarget(null)}
        title="Override Currency"
        subtitle={overrideTarget?.name}
        maxWidthClass="max-w-2xl"
      >
        {overrideTarget && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11.5px] font-bold">
                <Lock className="w-3 h-3" /> Edit disabled
              </span>
              <span className="text-[12px] text-[var(--color-text-muted)]">
                Manage custom payin and payout exchange rate multipliers
              </span>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 flex items-start gap-2.5 text-[12px] text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong>Access restricted:</strong> Currency rate editing is disabled for this entity. Contact your administrator to enable override access.
              </div>
            </div>

            <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[10.5px] font-bold uppercase text-[#1d4ed8]">
                    <th className="py-2.5 px-3">Currency Asset &amp; Chief Liquidity</th>
                    <th className="py-2.5 px-3">Overridden Multipliers</th>
                    <th className="py-2.5 px-3">Effective Schedule</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-3 px-3 font-bold">INR</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-surface)]">Payin Rate = 1</span>
                        <span className="px-2 py-1 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-surface)]">Payout Rate = 1</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[var(--color-text-muted)] inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>2026-12-16T13:18:30</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--color-text-muted)]">
                <ShieldCheck className="w-4 h-4 text-[#1d4ed8]" />
                Overrides require multi-party approval before execution window triggers.
              </span>
              <Button type="button" variant="secondary" onClick={() => setOverrideTarget(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
