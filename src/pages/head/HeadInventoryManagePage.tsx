import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  EyeOff,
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
  Upload,
  X,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { CurrencyCode, HeadInventorySource, PaymentMode } from '../../types';

interface CapacityRowDraft {
  id: string;
  min: string;
  max: string;
  qty: string;
  avl: string;
}

const IFSC_BANK_MAP: Record<string, string> = {
  HDFC: 'HDFC Bank',
  UTIB: 'Axis Bank',
  SBIN: 'State Bank of India',
  ICIC: 'ICICI Bank',
  KKBK: 'Kotak Mahindra Bank',
  YESB: 'Yes Bank',
};

const BANK_OPTIONS = ['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Yes Bank'];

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

  // Exact Multi-Step Add Inventory Wizard State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<'choose' | 'p2p-type' | 'p2p-config' | 'p2a-config'>('choose');
  const [newInvType, setNewInvType] = useState<'All' | 'Payin' | 'Payout'>('All');
  const [newCurrency, setNewCurrency] = useState<'' | CurrencyCode>('');
  const [newMethod, setNewMethod] = useState<'' | 'BANK' | 'UPI'>('');
  // UPI step 2 fields
  const [upiBankOpt, setUpiBankOpt] = useState('');
  const [newVpa, setNewVpa] = useState('');
  const [newAlias, setNewAlias] = useState('');
  const [newLimitAmt, setNewLimitAmt] = useState('');
  // Bank step 2 fields
  const [newAccNo, setNewAccNo] = useState('');
  const [newIfsc, setNewIfsc] = useState('');
  const [newHolderName, setNewHolderName] = useState('');
  const [newBankName, setNewBankName] = useState('');
  const [newAccType, setNewAccType] = useState<'Saving Account' | 'Current Account' | ''>('');
  const [newFttAccepted, setNewFttAccepted] = useState(true);
  const [newSingleShot, setNewSingleShot] = useState(false);
  // P2A fields
  const [p2aApiName, setP2aApiName] = useState('');
  const [p2aAlias, setP2aAlias] = useState('');
  const [p2aType, setP2aType] = useState<'PAYIN' | 'PAYOUT'>('PAYIN');
  const [p2aUrl, setP2aUrl] = useState('');
  const [p2aLoginId, setP2aLoginId] = useState('');
  const [p2aPassword, setP2aPassword] = useState('');
  const [showP2aPwd, setShowP2aPwd] = useState(false);
  const [capacityDrafts, setCapacityDrafts] = useState<CapacityRowDraft[]>([
    { id: 'c1', min: '100', max: '50000', qty: '100', avl: '100' },
  ]);

  // Row Modals: QR, Set Limit Time, Capacity Ranges, 3-Tab Edit Modal
  const [qrTarget, setQrTarget] = useState<HeadInventorySource | null>(null);

  const [limitTimeTarget, setLimitTimeTarget] = useState<HeadInventorySource | null>(null);
  const [selectedDay, setSelectedDay] = useState(20);
  const [calHour, setCalHour] = useState('11');
  const [calMin, setCalMin] = useState('59');
  const [calAmPm, setCalAmPm] = useState<'AM' | 'PM'>('PM');

  const [capacityTarget, setCapacityTarget] = useState<HeadInventorySource | null>(null);
  const [capacityEditMode, setCapacityEditMode] = useState(false);
  const [editCapRows, setEditCapRows] = useState<CapacityRowDraft[]>([]);

  const [editTarget, setEditTarget] = useState<HeadInventorySource | null>(null);
  const [editTab, setEditTab] = useState<'account' | 'config' | 'limits'>('account');
  const [inlineEditing, setInlineEditing] = useState(false);
  const [editAccountOrVpa, setEditAccountOrVpa] = useState('');
  const [editHolder, setEditHolder] = useState('');
  const [editIfsc, setEditIfsc] = useState('');
  const [editBankName, setEditBankName] = useState('');
  const [editAccType, setEditAccType] = useState<'Saving' | 'Current'>('Current');
  const [editScope, setEditScope] = useState<'All' | 'Payin' | 'Payout'>('All');
  const [editSingleShot, setEditSingleShot] = useState(false);
  const [editThresholdAmt, setEditThresholdAmt] = useState('');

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

  const resetWizard = () => {
    setWizardStep('choose');
    setNewInvType('All');
    setNewCurrency('');
    setNewMethod('');
    setUpiBankOpt('');
    setNewVpa('');
    setNewAlias('');
    setNewLimitAmt('');
    setNewAccNo('');
    setNewIfsc('');
    setNewHolderName('');
    setNewBankName('');
    setNewAccType('');
    setNewFttAccepted(true);
    setNewSingleShot(false);
    setP2aApiName('');
    setP2aAlias('');
    setP2aType('PAYIN');
    setP2aUrl('');
    setP2aLoginId('');
    setP2aPassword('');
    setCapacityDrafts([{ id: 'c1', min: '100', max: '50000', qty: '100', avl: '100' }]);
  };

  const handleIfscChange = (val: string) => {
    const clean = val.toUpperCase().slice(0, 11);
    setNewIfsc(clean);
    const prefix = clean.slice(0, 4);
    if (IFSC_BANK_MAP[prefix]) {
      setNewBankName(IFSC_BANK_MAP[prefix]);
    }
  };

  const handleCreateInventory = (e: React.FormEvent) => {
    e.preventDefault();
    const firstCap = capacityDrafts[0] || { min: '100', max: '50000', qty: '100' };
    if (wizardStep === 'p2p-config') {
      if (newMethod === 'UPI') {
        if (!newVpa.trim() || !newAlias.trim()) {
          pushToast({ type: 'error', title: 'Missing UPI Details', description: 'Enter UPI ID and Alias.' });
          return;
        }
        addHeadInventory({
          categoryFlow: 'P2P',
          inventoryType: newInvType,
          currency: (newCurrency || 'INR') as CurrencyCode,
          mode: 'UPI',
          accountOrVpa: newVpa.trim(),
          holderName: newAlias.trim(),
          bankName: upiBankOpt || undefined,
          minLimit: Number(firstCap.min) || 100,
          maxLimit: Number(newLimitAmt) || Number(firstCap.max) || 50000,
          capacityMin: Number(firstCap.min) || 100,
          capacityMax: Number(firstCap.max) || 50000,
          capacityQty: Number(firstCap.qty) || 100,
          fttAccepted: newFttAccepted,
          singleShot: newSingleShot,
        });
      } else if (newMethod === 'BANK') {
        if (!newAccNo.trim() || !newIfsc.trim() || !newHolderName.trim() || !newBankName.trim()) {
          pushToast({ type: 'error', title: 'Missing Bank Details', description: 'Complete Account Number, IFSC, Holder Name, and Bank Name.' });
          return;
        }
        addHeadInventory({
          categoryFlow: 'P2P',
          inventoryType: newInvType,
          currency: (newCurrency || 'INR') as CurrencyCode,
          mode: 'Bank Transfer',
          accountOrVpa: newAccNo.trim(),
          holderName: newHolderName.trim(),
          ifsc: newIfsc.trim(),
          bankName: newBankName.trim(),
          accountType: newAccType === 'Saving Account' ? 'Saving' : 'Current',
          minLimit: Number(firstCap.min) || 100,
          maxLimit: Number(newLimitAmt) || Number(firstCap.max) || 50000,
          capacityMin: Number(firstCap.min) || 100,
          capacityMax: Number(firstCap.max) || 50000,
          capacityQty: Number(firstCap.qty) || 100,
          fttAccepted: newFttAccepted,
          singleShot: newSingleShot,
        });
      }
      setCategoryFlow('P2P');
    } else if (wizardStep === 'p2a-config') {
      if (!p2aApiName.trim() || !p2aUrl.trim()) {
        pushToast({ type: 'error', title: 'Missing P2A Details', description: 'Enter API Name and API URL.' });
        return;
      }
      const mappedType: 'Payin' | 'Payout' = p2aType === 'PAYOUT' ? 'Payout' : 'Payin';
      const mode: PaymentMode = 'UPI';
      addHeadInventory({
        categoryFlow: 'P2A',
        inventoryType: mappedType,
        currency: (newCurrency || 'INR') as CurrencyCode,
        mode,
        accountOrVpa: p2aUrl.trim(),
        holderName: p2aAlias.trim() || p2aApiName.trim(),
        apiName: p2aApiName.trim(),
        apiUrl: p2aUrl.trim(),
        minLimit: Number(firstCap.min) || 100,
        maxLimit: Number(newLimitAmt) || Number(firstCap.max) || 100000,
        capacityMin: Number(firstCap.min) || 100,
        capacityMax: Number(firstCap.max) || 100000,
        capacityQty: Number(firstCap.qty) || 100,
        fttAccepted: true,
        singleShot: false,
      });
      setCategoryFlow('P2A');
    }
    setAddModalOpen(false);
    resetWizard();
  };

  const openCapacityModal = (item: HeadInventorySource) => {
    setCapacityTarget(item);
    setCapacityEditMode(false);
    setEditCapRows([
      {
        id: 'cap-1',
        min: String(item.capacityMin),
        max: String(item.capacityMax),
        qty: String(item.capacityQty),
        avl: String(item.availableQty),
      },
    ]);
  };

  const handleSaveCapacityRanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capacityTarget) return;
    const primary = editCapRows[0];
    if (primary) {
      updateHeadInventory(capacityTarget.id, {
        capacityMin: Number(primary.min) || capacityTarget.capacityMin,
        capacityMax: Number(primary.max) || capacityTarget.capacityMax,
        capacityQty: Number(primary.qty) || capacityTarget.capacityQty,
        availableQty: Number(primary.avl) || capacityTarget.availableQty,
      });
    }
    setCapacityTarget(null);
  };

  const openEditModal = (item: HeadInventorySource) => {
    setEditTarget(item);
    setEditTab('account');
    setInlineEditing(false);
    setEditAccountOrVpa(item.accountOrVpa);
    setEditHolder(item.holderName);
    setEditIfsc(item.ifsc || '');
    setEditBankName(item.bankName || '');
    setEditAccType(item.accountType || 'Current');
    setEditScope(item.inventoryType);
    setEditSingleShot(item.singleShot);
    setEditThresholdAmt(String(item.availableLimit));
  };

  const handleApplyLimitTime = () => {
    if (!limitTimeTarget) return;
    const formatted = `2026-12-${String(selectedDay).padStart(2, '0')} ${calHour.padStart(2, '0')}:${calMin.padStart(2, '0')} ${calAmPm}`;
    updateHeadInventory(limitTimeTarget.id, { limitTime: formatted });
    setLimitTimeTarget(null);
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
              resetWizard();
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
                      onClick={() => setLimitTimeTarget(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--color-border)] text-[11px] font-semibold hover:bg-[var(--color-hover)] whitespace-nowrap"
                    >
                      <CalendarClock className="w-3.5 h-3.5 text-[#1d4ed8]" />
                      <span>{item.limitTime ? item.limitTime.slice(5, 16) : 'Set'}</span>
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
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)]"
                        title="Edit Inventory"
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

      {/* EXACT Multi-Step Add Inventory Wizard matching step_49, step_51, step_55, step_195 */}
      <Modal
        open={addModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          resetWizard();
        }}
        title="Add Inventory"
        subtitle="Add a new inventory source and set limits"
        maxWidthClass="max-w-2xl"
      >
        {wizardStep === 'choose' && (
          <div className="flex flex-col gap-3">
            <div className="text-[13px] font-bold text-[var(--color-text-main)]">Select Inventory Flow</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWizardStep('p2p-type')}
                className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/80 text-left transition-colors"
              >
                <div className="font-bold text-[#1d4ed8]">P2P Inventory</div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">Bank Account or UPI VPA</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewCurrency('');
                  setWizardStep('p2a-config');
                }}
                className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)] text-left transition-colors"
              >
                <div className="font-bold text-[var(--color-text-main)]">P2A Inventory</div>
                <div className="text-[11.5px] text-[var(--color-text-muted)] mt-1">External API Endpoint</div>
              </button>
            </div>
          </div>
        )}

        {wizardStep === 'p2p-type' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11.5px] font-bold">
                P2P
              </span>
              <button
                type="button"
                onClick={() => setWizardStep('choose')}
                className="inline-flex items-center gap-1 text-[12px] text-[var(--color-text-muted)] hover:text-[#1d4ed8] font-medium"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Change flow
              </button>
            </div>

            <div className="text-[13px] font-bold">Select Inventory Type</div>
            <div className="grid grid-cols-3 gap-3">
              {(['All', 'Payin', 'Payout'] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => {
                    setNewInvType(tp);
                    setNewCurrency('');
                    setNewMethod('');
                    setWizardStep('p2p-config');
                  }}
                  className="h-11 px-4 rounded-xl border border-emerald-300 bg-[var(--color-bg-surface)] hover:bg-emerald-50/70 font-bold text-[13px] text-[var(--color-text-main)]"
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>
        )}

        {wizardStep === 'p2p-config' && (
          <form onSubmit={handleCreateInventory} className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1">
            {/* Step Breadcrumbs matching step_55 */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11.5px] font-bold">
                  P2P
                </span>
                <button
                  type="button"
                  onClick={() => setWizardStep('choose')}
                  className="inline-flex items-center gap-1 text-[12px] text-[var(--color-text-muted)] hover:text-[#1d4ed8]"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Change flow
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11.5px] font-bold uppercase">
                  {newInvType}
                </span>
                <button
                  type="button"
                  onClick={() => setWizardStep('p2p-type')}
                  className="inline-flex items-center gap-1 text-[12px] text-[var(--color-text-muted)] hover:text-[#1d4ed8]"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Change type
                </button>
              </div>
            </div>

            {/* Step 1: Inventory Configuration */}
            <div>
              <div className="flex items-center gap-2 text-[13.5px] font-bold mb-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold inline-flex items-center justify-center">
                  1
                </span>
                <span>Inventory Configuration</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => {
                      setNewCurrency(e.target.value as '' | CurrencyCode);
                      setNewMethod('');
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                  >
                    <option value="">Select Currency</option>
                    <option value="INR">INR</option>
                  </select>
                </div>

                {newCurrency && (
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Payment Method</label>
                    <select
                      value={newMethod}
                      onChange={(e) => setNewMethod(e.target.value as '' | 'BANK' | 'UPI')}
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    >
                      <option value="">Select Mode</option>
                      <option value="BANK">BANK</option>
                      <option value="UPI">UPI</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: UPI Details matching step_55 */}
            {newCurrency && newMethod === 'UPI' && (
              <div className="pt-2 border-t border-[var(--color-border)] flex flex-col gap-3">
                <div className="flex items-center gap-2 text-[13.5px] font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold inline-flex items-center justify-center">
                    2
                  </span>
                  <span>UPI Details</span>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">Select Bank (Optional)</label>
                  <select
                    value={upiBankOpt}
                    onChange={(e) => setUpiBankOpt(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                  >
                    <option value="">Search bank...</option>
                    {BANK_OPTIONS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">UPI ID *</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newVpa}
                      onChange={(e) => setNewVpa(e.target.value)}
                      placeholder="example@upi"
                      className="flex-1 h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setNewVpa(`lazer${Math.floor(100 + Math.random() * 899)}@okicici`);
                        pushToast({ type: 'info', title: 'QR Generated for VPA' });
                      }}
                      className="h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-bold hover:bg-[var(--color-hover)]"
                    >
                      QR
                    </button>
                    <button
                      type="button"
                      onClick={() => pushToast({ type: 'info', title: 'QR Upload Ready' })}
                      className="h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-bold hover:bg-[var(--color-hover)] inline-flex items-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Alias *</label>
                    <input
                      type="text"
                      value={newAlias}
                      onChange={(e) => setNewAlias(e.target.value)}
                      placeholder="Enter alias"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Limit Amount *</label>
                    <input
                      type="number"
                      value={newLimitAmt}
                      onChange={(e) => setNewLimitAmt(e.target.value)}
                      placeholder="Enter limit"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Bank Details matching step_195_shot_1 & shot_2 */}
            {newCurrency && newMethod === 'BANK' && (
              <div className="pt-2 border-t border-[var(--color-border)] flex flex-col gap-3">
                <div className="flex items-center gap-2 text-[13.5px] font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold inline-flex items-center justify-center">
                    2
                  </span>
                  <span>Bank Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Account Number *</label>
                    <input
                      type="text"
                      value={newAccNo}
                      onChange={(e) => setNewAccNo(e.target.value)}
                      placeholder="Enter account number"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">IFSC Code *</label>
                    <input
                      type="text"
                      value={newIfsc}
                      onChange={(e) => handleIfscChange(e.target.value)}
                      placeholder="e.g. HDFC0001234"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px] uppercase"
                    />
                    <div className="text-[10.5px] text-[var(--color-text-muted)] mt-0.5">
                      {newIfsc.length}/11 — Bank name will auto-fill
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Account Holder Name *</label>
                    <input
                      type="text"
                      value={newHolderName}
                      onChange={(e) => setNewHolderName(e.target.value)}
                      placeholder="Enter holder name"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Bank Name *</label>
                    <input
                      type="text"
                      value={newBankName}
                      onChange={(e) => setNewBankName(e.target.value)}
                      placeholder="Auto-filled or enter bank name"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Account Type *</label>
                    <select
                      value={newAccType}
                      onChange={(e) => setNewAccType(e.target.value as typeof newAccType)}
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    >
                      <option value="">Select Account Type</option>
                      <option value="Saving Account">Saving Account</option>
                      <option value="Current Account">Current Account</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Bank Limit *</label>
                    <input
                      type="number"
                      value={newLimitAmt}
                      onChange={(e) => setNewLimitAmt(e.target.value)}
                      placeholder="Enter limit"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Common Capacity Range + FTT + Single Shot toggles once Payment Method selected */}
            {newCurrency && newMethod && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[12.5px] font-bold">FTT Acceptance</div>
                      <div className="text-[10.5px] text-[var(--color-text-muted)]">
                        Enable or disable FTT transactions
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={newFttAccepted}
                      onClick={() => setNewFttAccepted((v) => !v)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center shrink-0 ${
                        newFttAccepted ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[12.5px] font-bold">Single shot Payment</div>
                      <div className="text-[10.5px] text-[var(--color-text-muted)]">
                        Allows One Shot Payment only
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={newSingleShot}
                      onClick={() => setNewSingleShot((v) => !v)}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center shrink-0 ${
                        newSingleShot ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11.5px] font-semibold">Capacity Range (optional)</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCapacityDrafts((prev) => [
                          ...prev,
                          { id: `c-${Date.now()}`, min: '100', max: '10000', qty: '50', avl: '50' },
                        ])
                      }
                      className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#1d4ed8]"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Row
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {capacityDrafts.map((row, idx) => (
                      <div key={row.id} className="grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          value={row.min}
                          onChange={(e) =>
                            setCapacityDrafts((p) =>
                              p.map((r, i) => (i === idx ? { ...r, min: e.target.value } : r))
                            )
                          }
                          placeholder="From (₹)"
                          className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
                        />
                        <input
                          type="number"
                          value={row.max}
                          onChange={(e) =>
                            setCapacityDrafts((p) =>
                              p.map((r, i) => (i === idx ? { ...r, max: e.target.value } : r))
                            )
                          }
                          placeholder="To (₹)"
                          className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
                        />
                        <input
                          type="number"
                          value={row.qty}
                          onChange={(e) =>
                            setCapacityDrafts((p) =>
                              p.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r))
                            )
                          }
                          placeholder="Qty"
                          className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border)]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setAddModalOpen(false);
                  resetWizard();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!newCurrency || !newMethod}>
                Save Inventory
              </Button>
            </div>
          </form>
        )}

        {wizardStep === 'p2a-config' && (
          <form onSubmit={handleCreateInventory} className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] text-[11.5px] font-bold">P2A</span>
              <button
                type="button"
                onClick={() => setWizardStep('choose')}
                className="inline-flex items-center gap-1 text-[12px] text-[var(--color-text-muted)] hover:text-[#1d4ed8]"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Change flow
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2 text-[13.5px] font-bold mb-2">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold inline-flex items-center justify-center">
                  1
                </span>
                <span>P2A Inventory Configuration</span>
              </div>
              <label className="block text-[11.5px] font-semibold mb-1">Currency</label>
              <select
                value={newCurrency}
                onChange={(e) => setNewCurrency(e.target.value as '' | CurrencyCode)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
              >
                <option value="">Select Currency</option>
                <option value="INR">INR</option>
              </select>
            </div>

            {newCurrency && (
              <div className="pt-2 border-t border-[var(--color-border)] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13.5px] font-bold">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold inline-flex items-center justify-center">
                      2
                    </span>
                    <span>P2A Inventory Details</span>
                  </div>
                  <span className="text-[11.5px] font-bold text-[#1d4ed8]">Currency: {newCurrency}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">API Name *</label>
                    <input
                      type="text"
                      value={p2aApiName}
                      onChange={(e) => setP2aApiName(e.target.value)}
                      placeholder="RailGate Auto UPI"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Alias</label>
                    <input
                      type="text"
                      value={p2aAlias}
                      onChange={(e) => setP2aAlias(e.target.value)}
                      placeholder="Enter alias"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Type</label>
                    <select
                      value={p2aType}
                      onChange={(e) => setP2aType(e.target.value as 'PAYIN' | 'PAYOUT')}
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    >
                      <option value="PAYIN">PAYIN</option>
                      <option value="PAYOUT">PAYOUT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Limit Amount *</label>
                    <input
                      type="number"
                      value={newLimitAmt}
                      onChange={(e) => setNewLimitAmt(e.target.value)}
                      placeholder="Enter limit"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">API URL *</label>
                  <input
                    type="url"
                    value={p2aUrl}
                    onChange={(e) => setP2aUrl(e.target.value)}
                    placeholder="https://api.example.com/v2/payin"
                    className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Login ID</label>
                    <input
                      type="text"
                      value={p2aLoginId}
                      onChange={(e) => setP2aLoginId(e.target.value)}
                      placeholder="API login ID"
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showP2aPwd ? 'text' : 'password'}
                        value={p2aPassword}
                        onChange={(e) => setP2aPassword(e.target.value)}
                        placeholder="API secret"
                        className="w-full h-10 px-3 pr-9 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowP2aPwd((s) => !s)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                      >
                        {showP2aPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border)]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setAddModalOpen(false);
                  resetWizard();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!newCurrency}>
                Add Inventory
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Set Limit Time Modal matching step_197_shot_1_head_inv_set_limit_time_modal.png */}
      <Modal
        open={Boolean(limitTimeTarget)}
        onClose={() => setLimitTimeTarget(null)}
        title="Set Limit Time"
        subtitle={limitTimeTarget?.accountOrVpa}
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <button type="button" className="p-1 rounded-lg hover:bg-[var(--color-hover)]">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[13.5px] font-bold">December, 2026</span>
              <button type="button" className="p-1 rounded-lg hover:bg-[var(--color-hover)]">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--color-text-muted)] mb-1.5">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[12px]">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`h-8 rounded-lg font-semibold transition-colors ${
                    selectedDay === day
                      ? 'bg-[#1d4ed8] text-white'
                      : 'hover:bg-[var(--color-hover)] text-[var(--color-text-main)]'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-4 py-3">
            <span className="text-[12.5px] font-bold">Time:</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="1"
                max="12"
                value={calHour}
                onChange={(e) => setCalHour(e.target.value)}
                className="w-12 h-8 text-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-bold"
              />
              <span>:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={calMin}
                onChange={(e) => setCalMin(e.target.value)}
                className="w-12 h-8 text-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-bold"
              />
              <div className="inline-flex rounded-lg border border-[var(--color-border)] overflow-hidden ml-1">
                {(['AM', 'PM'] as const).map((ap) => (
                  <button
                    key={ap}
                    type="button"
                    onClick={() => setCalAmPm(ap)}
                    className={`px-2.5 h-8 text-[11px] font-bold ${
                      calAmPm === ap ? 'bg-[#1d4ed8] text-white' : 'bg-[var(--color-bg-card)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {ap}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setLimitTimeTarget(null)}>Cancel</Button>
            <Button type="button" variant="primary" onClick={handleApplyLimitTime}>Apply</Button>
          </div>
        </div>
      </Modal>

      {/* Capacity Ranges Modal matching step_197_shot_2 & step_201_shot_1 */}
      <Modal
        open={Boolean(capacityTarget)}
        onClose={() => setCapacityTarget(null)}
        title="Capacity Ranges"
        subtitle={`${capacityTarget?.accountOrVpa || ''} · Limit: ₹${(capacityTarget?.availableLimit || 0).toLocaleString('en-IN')}`}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveCapacityRanges} className="flex flex-col gap-4">
          {!capacityEditMode ? (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex items-center justify-between">
              <div>
                <div className="text-[14px] font-bold">
                  ₹{capacityTarget?.capacityMin.toLocaleString('en-IN')} – ₹{capacityTarget?.capacityMax.toLocaleString('en-IN')}
                </div>
                <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                  Qty {capacityTarget?.capacityQty} · Avl {capacityTarget?.availableQty}
                </div>
              </div>
              <Button type="button" variant="primary" onClick={() => setCapacityEditMode(true)} className="h-9 px-3.5 rounded-xl">
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Ranges</span>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--color-border)] rounded-xl">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[var(--color-bg-surface)] border-b border-[var(--color-border)] text-[10.5px] font-bold uppercase text-[var(--color-text-muted)]">
                    <th className="py-2.5 px-3">Min Amount</th>
                    <th className="py-2.5 px-3">Max Amount</th>
                    <th className="py-2.5 px-3">Quantity</th>
                    <th className="py-2.5 px-3">Available Quantity</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {editCapRows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.min}
                          onChange={(e) =>
                            setEditCapRows((p) => p.map((r, i) => (i === idx ? { ...r, min: e.target.value } : r)))
                          }
                          className="w-24 h-8 px-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.max}
                          onChange={(e) =>
                            setEditCapRows((p) => p.map((r, i) => (i === idx ? { ...r, max: e.target.value } : r)))
                          }
                          className="w-24 h-8 px-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.qty}
                          onChange={(e) =>
                            setEditCapRows((p) => p.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r)))
                          }
                          className="w-20 h-8 px-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          value={row.avl}
                          onChange={(e) =>
                            setEditCapRows((p) => p.map((r, i) => (i === idx ? { ...r, avl: e.target.value } : r)))
                          }
                          className="w-20 h-8 px-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)]"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setEditCapRows((p) => [
                              ...p,
                              { id: `cap-${Date.now()}`, min: '100', max: '25000', qty: '50', avl: '50' },
                            ])
                          }
                          className="p-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[#1d4ed8]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCapacityTarget(null)}>Cancel</Button>
            {capacityEditMode && <Button type="submit" variant="primary">Save</Button>}
          </div>
        </form>
      </Modal>

      {/* 3-Tab Edit Modal: Inventory Banking Information matching step_197_shot_3 & step_203 */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Inventory Banking Information"
        subtitle="Complete banking, payment gateway configuration and limit details"
        maxWidthClass="max-w-3xl"
      >
        {editTarget && (
          <div className="flex flex-col gap-4">
            {/* Top Utility Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
              <div className="inline-flex items-center gap-2">
                <span className="font-bold text-[#1d4ed8]">{editTarget.inventoryCode}</span>
                <Badge tone={editTarget.liveStatus ? 'success' : 'neutral'}>
                  {editTarget.liveStatus ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => pushToast({ type: 'info', title: 'Limit Synced', description: `${editTarget.inventoryCode} balance synced.` })}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh limit</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setInlineEditing((v) => !v)}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{inlineEditing ? 'View Mode' : 'Edit'}</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Left 3 Navigation Tabs */}
              <div className="md:col-span-4 flex flex-col gap-1.5">
                {[
                  { id: 'account', label: 'Account Details' },
                  { id: 'config', label: 'Inventory Configuration' },
                  { id: 'limits', label: 'Limits & Capacity' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEditTab(tab.id as typeof editTab)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-[13px] font-semibold border transition-colors ${
                      editTab === tab.id
                        ? 'bg-indigo-50 text-[#1d4ed8] border-indigo-200'
                        : 'bg-[var(--color-bg-surface)] border-transparent text-[var(--color-text-body)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Right Content Pane */}
              <div className="md:col-span-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4">
                {editTab === 'account' && (
                  <div className="flex flex-col gap-3 text-[13px]">
                    <div className="font-bold text-[14px]">
                      {editTarget.mode === 'UPI' ? 'UPI Inventory Details' : 'Bank Account Details'}
                    </div>
                    {inlineEditing ? (
                      <>
                        <div>
                          <label className="block text-[11.5px] font-semibold mb-1">
                            {editTarget.mode === 'UPI' ? 'UPI ID (VPA) *' : 'Account Number *'}
                          </label>
                          <input
                            type="text"
                            value={editAccountOrVpa}
                            onChange={(e) => setEditAccountOrVpa(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-semibold mb-1">
                            {editTarget.mode === 'UPI' ? 'Alias *' : 'Account Holder Name *'}
                          </label>
                          <input
                            type="text"
                            value={editHolder}
                            onChange={(e) => setEditHolder(e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                          />
                        </div>
                        {editTarget.mode !== 'UPI' && (
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11.5px] font-semibold mb-1">IFSC Code *</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={editIfsc}
                                  onChange={(e) => setEditIfsc(e.target.value.toUpperCase())}
                                  className="w-full h-9 px-3 pr-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                                />
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-2 top-1/2 -translate-y-1/2" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11.5px] font-semibold mb-1">Bank Name</label>
                              <input
                                type="text"
                                value={editBankName}
                                onChange={(e) => setEditBankName(e.target.value)}
                                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                              />
                            </div>
                          </div>
                        )}
                        <div className="flex justify-end pt-2">
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              updateHeadInventory(editTarget.id, {
                                accountOrVpa: editAccountOrVpa,
                                holderName: editHolder,
                                ifsc: editIfsc || editTarget.ifsc,
                                bankName: editBankName || editTarget.bankName,
                                accountType: editAccType,
                              });
                              setInlineEditing(false);
                            }}
                          >
                            {editTarget.mode === 'UPI' ? 'Update Details' : 'Update Account'}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                        <div>
                          <div className="text-[var(--color-text-muted)] text-[11px]">Account / VPA</div>
                          <div className="font-bold text-[#1d4ed8]">{editTarget.accountOrVpa}</div>
                        </div>
                        <div>
                          <div className="text-[var(--color-text-muted)] text-[11px]">Holder / Alias</div>
                          <div className="font-semibold">{editTarget.holderName}</div>
                        </div>
                        {editTarget.ifsc && (
                          <div>
                            <div className="text-[var(--color-text-muted)] text-[11px]">IFSC / Bank</div>
                            <div className="font-semibold">{editTarget.ifsc} · {editTarget.bankName}</div>
                          </div>
                        )}
                        <div>
                          <div className="text-[var(--color-text-muted)] text-[11px]">Status</div>
                          <Badge tone="success">Active</Badge>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {editTab === 'config' && (
                  <div className="flex flex-col gap-3.5 text-[12.5px]">
                    <div className="font-bold text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                      Basic Configuration
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                        <div className="text-[11px] text-[var(--color-text-muted)]">Currency Specification</div>
                        <div className="font-bold mt-0.5">{editTarget.currency} (Indian Rupee)</div>
                      </div>
                      <div className="p-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                        <div className="text-[11px] text-[var(--color-text-muted)]">Payment Mode</div>
                        <div className="font-bold mt-0.5">{editTarget.mode}</div>
                      </div>
                    </div>

                    <div className="font-bold text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
                      Payment &amp; Ingestion Rules
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                      <div>
                        <div className="font-bold">One Shot Processing</div>
                        <div className="text-[11px] text-[var(--color-text-muted)]">Single-shot payment enforcement</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditSingleShot((s) => !s)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                          editSingleShot ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {editSingleShot ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[var(--color-text-muted)] mb-1">
                        Inventory Scope
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['All', 'Payin', 'Payout'] as const).map((sc) => (
                          <button
                            key={sc}
                            type="button"
                            onClick={() => {
                              setEditScope(sc);
                              updateHeadInventory(editTarget.id, { inventoryType: sc });
                            }}
                            className={`h-9 rounded-lg font-bold text-[12px] border ${
                              editScope === sc
                                ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                                : 'bg-[var(--color-bg-card)] border-[var(--color-border)]'
                            }`}
                          >
                            {sc.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {editTab === 'limits' && (
                  <div className="flex flex-col gap-3.5 text-[12.5px]">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: 'Limit', val: editTarget.maxLimit },
                        { label: 'Used', val: Math.max(0, editTarget.maxLimit - editTarget.availableLimit) },
                        { label: 'Exposure', val: 0 },
                        { label: 'Remaining', val: editTarget.availableLimit },
                      ].map((box) => (
                        <div key={box.label} className="p-2.5 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                          <div className="text-[10.5px] text-[var(--color-text-muted)]">{box.label}</div>
                          <div className="font-bold tabular-nums mt-0.5">₹{box.val.toLocaleString('en-IN')}</div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Update Limit Amount (INR)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editThresholdAmt}
                          onChange={(e) => setEditThresholdAmt(e.target.value)}
                          className="flex-1 h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                        />
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            updateHeadInventory(editTarget.id, {
                              availableLimit: Number(editThresholdAmt) || editTarget.availableLimit,
                              maxLimit: Number(editThresholdAmt) || editTarget.maxLimit,
                            })
                          }
                        >
                          Update Limit
                        </Button>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-between">
                      <span>Capacity Range Allowed</span>
                      <strong>
                        ₹{editTarget.capacityMin} – ₹{editTarget.capacityMax.toLocaleString('en-IN')} (Qty: {editTarget.capacityQty})
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* QR Modal */}
      <Modal
        open={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
        title={`QR Code · ${qrTarget?.inventoryCode || ''}`}
        subtitle={qrTarget?.accountOrVpa}
      >
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="w-44 h-44 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 flex flex-col items-center justify-center">
            <QrCode className="w-24 h-24 text-[#1d4ed8]" />
          </div>
          <div className="font-mono text-[13px] font-bold">{qrTarget?.accountOrVpa}</div>
        </div>
      </Modal>
    </div>
  );
};
