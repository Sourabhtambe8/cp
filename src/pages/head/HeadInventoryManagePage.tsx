import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  Edit2,
  Filter,
  Landmark,
  LayoutGrid,
  List,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { HeadInventorySource, PaymentMode } from '../../types';

export const HeadInventoryManagePage: React.FC = () => {
  const {
    headInventory,
    addHeadInventory,
    updateHeadInventory,
    toggleHeadInventoryLive,
    softDeleteHeadInventory,
    pushToast,
  } = usePartner();

  const [categoryFlow, setCategoryFlow] = useState<'P2P' | 'P2A'>('P2P');
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const [entityType, setEntityType] = useState('Head');
  const [entity, setEntity] = useState('HEAD (Current) (You)');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [invTypeFilter, setInvTypeFilter] = useState('All');
  const [minLimitFilter, setMinLimitFilter] = useState('');
  const [maxLimitFilter, setMaxLimitFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Active' | 'Archive' | 'Deleted' | 'All'>('Active');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addStep, setAddStep] = useState<'choose' | 'p2p' | 'p2a'>('choose');
  const [newInvType, setNewInvType] = useState<'All' | 'Payin' | 'Payout'>('Payin');
  const [newMethod, setNewMethod] = useState<'UPI' | 'BANK'>('UPI');
  const [newVpaOrAcc, setNewVpaOrAcc] = useState('');
  const [newHolderName, setNewHolderName] = useState('');
  const [newIfsc, setNewIfsc] = useState('');
  const [newBankName, setNewBankName] = useState('');
  const [newApiName, setNewApiName] = useState('');
  const [newApiUrl, setNewApiUrl] = useState('');
  const [newMin, setNewMin] = useState('100');
  const [newMax, setNewMax] = useState('50000');
  const [newQty, setNewQty] = useState('100');

  const [qrTarget, setQrTarget] = useState<HeadInventorySource | null>(null);
  const [capacityTarget, setCapacityTarget] = useState<HeadInventorySource | null>(null);
  const [capMin, setCapMin] = useState('');
  const [capMax, setCapMax] = useState('');
  const [capQty, setCapQty] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return headInventory.filter((item) => {
      if (item.categoryFlow !== categoryFlow) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (currencyFilter !== 'All' && item.currency !== currencyFilter) return false;
      if (modeFilter !== 'All' && item.mode !== modeFilter) return false;
      if (invTypeFilter !== 'All' && item.inventoryType !== invTypeFilter) return false;
      if (minLimitFilter && item.maxLimit < Number(minLimitFilter)) return false;
      if (maxLimitFilter && item.minLimit > Number(maxLimitFilter)) return false;
      if (
        q &&
        !item.inventoryCode.toLowerCase().includes(q) &&
        !item.accountOrVpa.toLowerCase().includes(q) &&
        !item.holderName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    categoryFlow,
    currencyFilter,
    headInventory,
    invTypeFilter,
    maxLimitFilter,
    minLimitFilter,
    modeFilter,
    search,
    statusFilter,
  ]);

  const handleResetAll = () => {
    setCurrencyFilter('All');
    setModeFilter('All');
    setInvTypeFilter('All');
    setMinLimitFilter('');
    setMaxLimitFilter('');
    setStatusFilter('Active');
    setSearch('');
  };

  const handleCreateInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (addStep === 'p2p' && (!newVpaOrAcc.trim() || !newHolderName.trim())) {
      pushToast({ type: 'error', title: 'Missing Fields', description: 'Enter Account/VPA and Holder Name.' });
      return;
    }
    if (addStep === 'p2a' && (!newApiName.trim() || !newApiUrl.trim())) {
      pushToast({ type: 'error', title: 'Missing API Details', description: 'Enter API Name and API URL.' });
      return;
    }
    const mode: PaymentMode =
      addStep === 'p2a' ? 'UPI' : newMethod === 'UPI' ? 'UPI' : 'Bank Transfer';

    addHeadInventory({
      categoryFlow: addStep === 'p2a' ? 'P2A' : 'P2P',
      inventoryType: newInvType,
      currency: 'INR',
      mode,
      accountOrVpa: addStep === 'p2a' ? newApiUrl.trim() : newVpaOrAcc.trim(),
      holderName: addStep === 'p2a' ? newApiName.trim() : newHolderName.trim(),
      ifsc: newIfsc.trim() || undefined,
      bankName: newBankName.trim() || undefined,
      apiName: addStep === 'p2a' ? newApiName.trim() : undefined,
      apiUrl: addStep === 'p2a' ? newApiUrl.trim() : undefined,
      minLimit: Number(newMin) || 100,
      maxLimit: Number(newMax) || 50000,
      capacityMin: Number(newMin) || 100,
      capacityMax: Number(newMax) || 50000,
      capacityQty: Number(newQty) || 100,
      fttAccepted: true,
      singleShot: false,
    });
    setCategoryFlow(addStep === 'p2a' ? 'P2A' : 'P2P');
    setAddModalOpen(false);
    setAddStep('choose');
    setNewVpaOrAcc('');
    setNewHolderName('');
    setNewIfsc('');
    setNewBankName('');
    setNewApiName('');
    setNewApiUrl('');
  };

  const openCapacityModal = (item: HeadInventorySource) => {
    setCapacityTarget(item);
    setCapMin(String(item.capacityMin));
    setCapMax(String(item.capacityMax));
    setCapQty(String(item.capacityQty));
  };

  const handleSaveCapacity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capacityTarget) return;
    updateHeadInventory(capacityTarget.id, {
      capacityMin: Number(capMin) || capacityTarget.capacityMin,
      capacityMax: Number(capMax) || capacityTarget.capacityMax,
      capacityQty: Number(capQty) || capacityTarget.capacityQty,
    });
    setCapacityTarget(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Card matching step_168_shot_1_head_inventory_list.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">
              {categoryFlow} Inventory Management
            </h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Bank, UPI &amp; Crypto — select currency &amp; mode, filters apply instantly
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setSwitcherOpen((o) => !o)}
              className="h-10 px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px] font-semibold inline-flex items-center gap-2 hover:bg-[var(--color-hover)]"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#1d4ed8]" />
              <span>{categoryFlow} Inventory</span>
            </button>
            {switcherOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal py-1 z-30">
                {(['P2P', 'P2A'] as const).map((flow) => (
                  <button
                    key={flow}
                    type="button"
                    onClick={() => {
                      setCategoryFlow(flow);
                      setSwitcherOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-[12.5px] font-semibold hover:bg-[var(--color-hover)] ${
                      categoryFlow === flow ? 'text-[#1d4ed8] bg-indigo-50/70' : ''
                    }`}
                  >
                    {flow} Inventory
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Inventory Refreshed' })}
            className="h-10 w-10 !px-0 rounded-xl shrink-0"
            aria-label="Refresh inventory"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setAddStep('choose');
              setAddModalOpen(true);
            }}
            className="h-10 px-4 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Add New</span>
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <Filter className="w-4 h-4 text-[#1d4ed8]" />
            <span>Filters</span>
            <span className="px-2 py-0.5 rounded-full bg-[#1d4ed8] text-white text-[11px]">2</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[11.5px] font-semibold">
            Entity: {entity}
            <button type="button" onClick={handleResetAll} aria-label="Clear filter">
              <X className="w-3 h-3" />
            </button>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Entity Type</label>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="Head">Head</option>
              <option value="Branch">Branch</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Entity</label>
            <select
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="HEAD (Current) (You)">HEAD (Current) (You)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Currency</label>
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="All">All selected</option>
              <option value="INR">INR</option>
              <option value="USDT">USDT</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Mode</label>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="All">All selected</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">BANK</option>
              <option value="IMPS">IMPS</option>
              <option value="NEFT">NEFT</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Inventory Type</label>
            <select
              value={invTypeFilter}
              onChange={(e) => setInvTypeFilter(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="All">All selected</option>
              <option value="Payin">Payin</option>
              <option value="Payout">Payout</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Min Limit</label>
            <input
              type="number"
              value={minLimitFilter}
              onChange={(e) => setMinLimitFilter(e.target.value)}
              placeholder="e.g. 1"
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Max Limit</label>
            <input
              type="number"
              value={maxLimitFilter}
              onChange={(e) => setMaxLimitFilter(e.target.value)}
              placeholder="e.g. 50000"
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-text-muted)] mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            >
              <option value="Active">Active</option>
              <option value="Archive">Archive</option>
              <option value="Deleted">Deleted</option>
              <option value="All">All</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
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
          <Button type="button" variant="secondary" onClick={handleResetAll} className="h-9 px-3 rounded-xl">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </Button>
        </div>
      </div>

      {/* 12-col Inventory Table */}
      {viewMode === 'table' ? (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[10.5px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Assigned</th>
                <th className="py-3 px-3">Currency / Mode</th>
                <th className="py-3 px-3">Account / UPI / Wallet</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3 text-right">Available Limit</th>
                <th className="py-3 px-3">Inventory Details</th>
                <th className="py-3 px-3">Set Limit Time</th>
                <th className="py-3 px-3">Capacity</th>
                <th className="py-3 px-3 text-center">QR</th>
                <th className="py-3 px-3 text-center">Live</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-[12.5px]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3 px-3">
                    <Badge tone={item.liveStatus ? 'success' : 'neutral'}>
                      {item.liveStatus ? 'Live' : 'Unlive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 text-[12px] text-[var(--color-text-muted)]">{item.assignedTo}</td>
                  <td className="py-3 px-3 font-semibold">{item.currency} / {item.mode}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#1d4ed8]">{item.accountOrVpa}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">{item.holderName}</div>
                  </td>
                  <td className="py-3 px-3">
                    <Badge tone="info">{item.categoryFlow} {item.inventoryType}</Badge>
                  </td>
                  <td className="py-3 px-3 text-right font-bold tabular-nums">
                    ₹{item.availableLimit.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-[11.5px] text-[var(--color-text-muted)]">
                    {item.ifsc ? `${item.bankName || ''} (${item.ifsc})` : item.inventoryCode}
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => pushToast({ type: 'info', title: 'Limit Window Updated', description: `Expiry active until ${item.limitTime || '23:59'}` })}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--color-border)] text-[11px] font-semibold hover:bg-[var(--color-hover)]"
                    >
                      <CalendarClock className="w-3.5 h-3.5" /> Set
                    </button>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-[11.5px] font-semibold">
                      ₹{item.capacityMin}–₹{item.capacityMax.toLocaleString('en-IN')}
                    </div>
                    <button
                      type="button"
                      onClick={() => openCapacityModal(item)}
                      className="text-[11px] text-[#1d4ed8] font-bold hover:underline"
                    >
                      Qty {item.capacityQty} (Avl {item.availableQty}) · Edit
                    </button>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => setQrTarget(item)}
                      aria-label="View QR"
                      className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.liveStatus}
                      onClick={() => toggleHeadInventoryLive(item.id)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                        item.liveStatus ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openCapacityModal(item)}
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => softDeleteHeadInventory(item.id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Move to Recycle Bin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
          {filtered.map((item) => (
            <div key={item.id} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[#1d4ed8]">{item.inventoryCode}</span>
                <Badge tone={item.liveStatus ? 'success' : 'neutral'}>{item.liveStatus ? 'Live' : 'Unlive'}</Badge>
              </div>
              <div className="font-bold text-[15px]">{item.accountOrVpa}</div>
              <div className="text-[12px] text-[var(--color-text-muted)]">{item.holderName}</div>
              <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex justify-between text-[12.5px]">
                <span>Available Limit</span>
                <strong className="tabular-nums">₹{item.availableLimit.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Inventory Modal matching step_168_shot_3_head_inventory_add_modal.png */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Inventory"
        subtitle="Add a new inventory source and set limits"
      >
        {addStep === 'choose' ? (
          <div className="flex flex-col gap-3">
            <div className="text-[12.5px] font-bold text-[var(--color-text-muted)]">Select Inventory Flow</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAddStep('p2p')}
                className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/80 text-left transition-colors"
              >
                <div className="font-bold text-[#1d4ed8]">P2P Inventory</div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Bank Account or UPI VPA</div>
              </button>
              <button
                type="button"
                onClick={() => setAddStep('p2a')}
                className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)] text-left transition-colors"
              >
                <div className="font-bold text-[var(--color-text-main)]">P2A Inventory</div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">External API Endpoint</div>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateInventory} className="flex flex-col gap-3.5">
            {addStep === 'p2p' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Inventory Type</label>
                    <select
                      value={newInvType}
                      onChange={(e) => setNewInvType(e.target.value as typeof newInvType)}
                      className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                    >
                      <option value="All">All</option>
                      <option value="Payin">Payin</option>
                      <option value="Payout">Payout</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Payment Method</label>
                    <select
                      value={newMethod}
                      onChange={(e) => setNewMethod(e.target.value as 'UPI' | 'BANK')}
                      className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                    >
                      <option value="UPI">UPI</option>
                      <option value="BANK">BANK</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">
                    {newMethod === 'UPI' ? 'UPI ID / VPA *' : 'Account Number *'}
                  </label>
                  <input
                    type="text"
                    value={newVpaOrAcc}
                    onChange={(e) => setNewVpaOrAcc(e.target.value)}
                    placeholder={newMethod === 'UPI' ? 'merchant@ptyes' : '50200077419283'}
                    className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">Account / Label Holder Name *</label>
                  <input
                    type="text"
                    value={newHolderName}
                    onChange={(e) => setNewHolderName(e.target.value)}
                    placeholder="Enter holder or label"
                    className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                  />
                </div>
                {newMethod === 'BANK' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">IFSC Code</label>
                      <input
                        type="text"
                        value={newIfsc}
                        onChange={(e) => setNewIfsc(e.target.value.toUpperCase())}
                        placeholder="HDFC0001234"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Bank Name</label>
                      <input
                        type="text"
                        value={newBankName}
                        onChange={(e) => setNewBankName(e.target.value)}
                        placeholder="HDFC Bank"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">API Name *</label>
                  <input
                    type="text"
                    value={newApiName}
                    onChange={(e) => setNewApiName(e.target.value)}
                    placeholder="RailGate Auto UPI"
                    className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">API URL *</label>
                  <input
                    type="url"
                    value={newApiUrl}
                    onChange={(e) => setNewApiUrl(e.target.value)}
                    placeholder="https://api.example.com/v2/payin"
                    className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
                  />
                </div>
              </>
            )}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">From (₹)</label>
                <input type="number" value={newMin} onChange={(e) => setNewMin(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">To (₹)</label>
                <input type="number" value={newMax} onChange={(e) => setNewMax(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Qty</label>
                <input type="number" value={newQty} onChange={(e) => setNewQty(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
              </div>
            </div>
            <div className="flex justify-between pt-2">
              <Button type="button" variant="secondary" onClick={() => setAddStep('choose')}>Back</Button>
              <Button type="submit" variant="primary">Save Inventory</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* QR Modal */}
      <Modal open={Boolean(qrTarget)} onClose={() => setQrTarget(null)} title={`QR Code · ${qrTarget?.inventoryCode || ''}`} subtitle={qrTarget?.accountOrVpa}>
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="w-44 h-44 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 flex flex-col items-center justify-center">
            <QrCode className="w-24 h-24 text-[#1d4ed8]" />
          </div>
          <div className="font-mono text-[13px] font-bold">{qrTarget?.accountOrVpa}</div>
        </div>
      </Modal>

      {/* Capacity Modal */}
      <Modal open={Boolean(capacityTarget)} onClose={() => setCapacityTarget(null)} title={`Update Capacity · ${capacityTarget?.inventoryCode || ''}`}>
        <form onSubmit={handleSaveCapacity} className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Min (₹)</label>
              <input type="number" value={capMin} onChange={(e) => setCapMin(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Max (₹)</label>
              <input type="number" value={capMax} onChange={(e) => setCapMax(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Quantity</label>
              <input type="number" value={capQty} onChange={(e) => setCapQty(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCapacityTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Capacity</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
