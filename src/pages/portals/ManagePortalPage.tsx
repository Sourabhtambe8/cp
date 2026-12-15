import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Gauge,
  Globe,
  Globe2,
  KeyRound,
  LayoutGrid,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sliders,
  XCircle,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { PaymentMode, Portal, PortalMode } from '../../types';
import { formatDateTime } from '../../utils/formatters';

const PAYOUT_RAIL_OPTIONS: PaymentMode[] = ['UPI', 'IMPS', 'NEFT', 'RTGS', 'Bank Transfer', 'Crypto TRC20'];

export const ManagePortalPage: React.FC = () => {
  const { portals, togglePortalStatus, updatePortal, rotatePortalKey, allocatePortalLimit, updatePortalPayoutConfig } =
    usePartner();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Modals
  const [detailPortal, setDetailPortal] = useState<Portal | null>(null);
  const [editingPortal, setEditingPortal] = useState<Portal | null>(null);
  const [editMode, setEditMode] = useState<PortalMode>('Manual');
  const [editMinAmount, setEditMinAmount] = useState('');
  const [editIp, setEditIp] = useState('');
  const [editPayinCb, setEditPayinCb] = useState('');
  const [editPayoutCb, setEditPayoutCb] = useState('');

  const [rotateTarget, setRotateTarget] = useState<Portal | null>(null);
  const [limitTarget, setLimitTarget] = useState<Portal | null>(null);
  const [newLimitInput, setNewLimitInput] = useState('');

  const [payoutTarget, setPayoutTarget] = useState<Portal | null>(null);
  const [payoutEnabled, setPayoutEnabled] = useState(true);
  const [payoutModes, setPayoutModes] = useState<PaymentMode[]>(['UPI', 'IMPS']);
  const [payoutMin, setPayoutMin] = useState('100');
  const [payoutMax, setPayoutMax] = useState('50000');
  const [payoutAutoLimit, setPayoutAutoLimit] = useState('5000');

  const filtered = useMemo(
    () =>
      portals.filter((p) => {
        if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.domain.toLowerCase().includes(q) ||
            p.whitelistedIp.includes(q)
          );
        }
        return true;
      }),
    [portals, search, statusFilter]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const openEditModal = (portal: Portal) => {
    setOpenMenuId(null);
    setEditingPortal(portal);
    setEditMode(portal.mode);
    setEditMinAmount(String(portal.minTransactionAmount));
    setEditIp(portal.whitelistedIp);
    setEditPayinCb(portal.payinCallbackUrl || '');
    setEditPayoutCb(portal.payoutCallbackUrl || '');
  };

  const handleSaveEdit = () => {
    if (!editingPortal) return;
    updatePortal(editingPortal.id, {
      mode: editMode,
      minTransactionAmount: Math.max(1, Number(editMinAmount) || 100),
      whitelistedIp: editIp.trim() || '198.51.100.12',
      payinCallbackUrl: editPayinCb.trim() || undefined,
      payoutCallbackUrl: editPayoutCb.trim() || undefined,
    });
    setEditingPortal(null);
  };

  const openLimitModal = (portal: Portal) => {
    setOpenMenuId(null);
    setLimitTarget(portal);
    setNewLimitInput(String(portal.currentLimit));
  };

  const handleSaveLimit = () => {
    if (!limitTarget) return;
    allocatePortalLimit(limitTarget.id, Math.max(1000, Number(newLimitInput) || limitTarget.currentLimit));
    setLimitTarget(null);
  };

  const openPayoutModal = (portal: Portal) => {
    setOpenMenuId(null);
    setPayoutTarget(portal);
    setPayoutEnabled(portal.payoutConfig.enabled);
    setPayoutModes(portal.payoutConfig.allowedModes);
    setPayoutMin(String(portal.payoutConfig.minPayout));
    setPayoutMax(String(portal.payoutConfig.maxPayout));
    setPayoutAutoLimit(String(portal.payoutConfig.autoApproveLimit));
  };

  const togglePayoutMode = (mode: PaymentMode) => {
    setPayoutModes((prev) => (prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]));
  };

  const handleSavePayoutConfig = () => {
    if (!payoutTarget) return;
    updatePortalPayoutConfig(payoutTarget.id, {
      enabled: payoutEnabled,
      allowedModes: payoutModes.length > 0 ? payoutModes : ['UPI'],
      minPayout: Math.max(1, Number(payoutMin) || 100),
      maxPayout: Math.max(100, Number(payoutMax) || 50000),
      autoApproveLimit: Math.max(0, Number(payoutAutoLimit) || 0),
    });
    setPayoutTarget(null);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Banner Card matching step_30_shot_2.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#1d4ed8] text-white flex items-center justify-center shadow-sm">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">Portal Management</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Manage and monitor all your portal configurations
            </p>
          </div>
        </div>
        <Link
          to="/commerce-partner/portal/add"
          className="h-10 px-4 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New Portal
        </Link>
      </div>

      {/* All Portals Table Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold">All Portals</h2>
              <p className="text-[11.5px] text-[var(--color-text-muted)]">
                {filtered.length} portals configured
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Portal Name"
                className="h-9 pl-9 pr-3 w-52 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
            >
              <option value="ALL">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">⏸️ Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[var(--color-bg-surface)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="py-3 px-3 font-bold">Portal Name</th>
                <th className="py-3 px-3 font-bold">Portal &amp; IP</th>
                <th className="py-3 px-3 font-bold">Mode</th>
                <th className="py-3 px-3 font-bold">Limit Allocation</th>
                <th className="py-3 px-3 font-bold">Verified</th>
                <th className="py-3 px-3 font-bold">Status</th>
                <th className="py-3 px-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<Globe2 className="w-6 h-6" />}
                      title="No portals found"
                      description="Try adjusting your search or filter"
                      action={
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<RefreshCw className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setSearch('');
                            setStatusFilter('ALL');
                          }}
                        >
                          Clear Filters
                        </Button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                paged.map((p) => {
                  const pct = Math.min(100, Math.round((p.usedLimit / Math.max(1, p.currentLimit)) * 100));
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setDetailPortal(p)}
                      className="hover:bg-[var(--color-hover)] cursor-pointer"
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-[var(--color-text-main)]">{p.name}</div>
                        <div className="text-[11px] text-[var(--color-text-muted)]">
                          Min {p.currency} {p.minTransactionAmount} · {p.transactionCount} txns
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11.5px]">{p.domain}</span>
                          <CopyButton value={p.domain} />
                        </div>
                        <div className="text-[11px] font-mono text-[var(--color-text-muted)] mt-0.5">
                          IP: {p.whitelistedIp}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge tone={statusTone(p.mode)}>{p.mode}</Badge>
                      </td>
                      <td className="py-3 px-3 min-w-[140px]">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span>₹{p.usedLimit.toLocaleString('en-IN')}</span>
                          <span>₹{p.currentLimit.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mt-1 overflow-hidden">
                          <div className="h-full rounded-full bg-[#1d4ed8]" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {p.verified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[12px]">
                            <CheckCircle2 className="w-4 h-4" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-[12px]">
                            <XCircle className="w-4 h-4" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <Badge tone={statusTone(p.status)} dot>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right relative" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="xs"
                            variant="secondary"
                            icon={<Eye className="w-3.5 h-3.5" />}
                            onClick={() => setDetailPortal(p)}
                          >
                            Details
                          </Button>
                          <button
                            type="button"
                            aria-label={`More actions for ${p.name}`}
                            onClick={() => setOpenMenuId((id) => (id === p.id ? null : p.id))}
                            className="w-7 h-7 rounded-lg border border-[var(--color-border)] inline-flex items-center justify-center hover:bg-[var(--color-hover)]"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {openMenuId === p.id && (
                          <div className="absolute right-4 mt-1 w-48 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1.5 z-30 text-left text-[12px]">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="w-full px-3 py-1.5 rounded-lg hover:bg-[var(--color-hover)] flex items-center gap-2 font-medium"
                            >
                              <Settings className="w-3.5 h-3.5 text-[#1d4ed8]" /> Edit Portal
                            </button>
                            <button
                              type="button"
                              onClick={() => openLimitModal(p)}
                              className="w-full px-3 py-1.5 rounded-lg hover:bg-[var(--color-hover)] flex items-center gap-2 font-medium"
                            >
                              <Gauge className="w-3.5 h-3.5 text-emerald-600" /> Limit Allocation
                            </button>
                            <button
                              type="button"
                              onClick={() => openPayoutModal(p)}
                              className="w-full px-3 py-1.5 rounded-lg hover:bg-[var(--color-hover)] flex items-center gap-2 font-medium"
                            >
                              <Sliders className="w-3.5 h-3.5 text-purple-600" /> Payout Configuration
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setRotateTarget(p);
                              }}
                              className="w-full px-3 py-1.5 rounded-lg hover:bg-amber-50 text-amber-700 flex items-center gap-2 font-semibold"
                            >
                              <KeyRound className="w-3.5 h-3.5" /> Rotate Portal Key
                            </button>
                            <div className="my-1 border-t border-[var(--color-border)]" />
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                togglePortalStatus(p.id);
                              }}
                              className={`w-full px-3 py-1.5 rounded-lg font-semibold text-left ${
                                p.status === 'Active' ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                            >
                              {p.status === 'Active' ? 'Deactivate Portal' : 'Activate Portal'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="portals"
        />
      </div>

      {/* Portal Details Modal */}
      <Modal
        open={!!detailPortal}
        onClose={() => setDetailPortal(null)}
        title={`Portal Details — ${detailPortal?.name || ''}`}
        subtitle={detailPortal?.domain}
        maxWidthClass="max-w-2xl"
        footer={
          detailPortal && (
            <>
              <Button variant="secondary" onClick={() => { const p = detailPortal; setDetailPortal(null); openLimitModal(p); }}>
                Limit Allocation
              </Button>
              <Button variant="secondary" onClick={() => { const p = detailPortal; setDetailPortal(null); openPayoutModal(p); }}>
                Payout Config
              </Button>
              <Button variant="primary" onClick={() => setDetailPortal(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {detailPortal && (
          <div className="flex flex-col gap-3 text-[12.5px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Portal ID &amp; Mode</div>
                <div className="font-bold mt-0.5 flex items-center justify-between">
                  <span>{detailPortal.id}</span>
                  <Badge tone={statusTone(detailPortal.mode)}>{detailPortal.mode}</Badge>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Whitelisted IP &amp; Security</div>
                <div className="font-mono font-bold mt-0.5 flex items-center justify-between">
                  <span>{detailPortal.whitelistedIp}</span>
                  <Badge tone={detailPortal.hsmSecurity ? 'success' : 'neutral'}>
                    {detailPortal.hsmSecurity ? 'HSM On' : 'Standard'}
                  </Badge>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)] sm:col-span-2">
                <div className="text-[11px] text-[var(--color-text-muted)]">Portal API Key</div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <code className="font-mono font-semibold">{detailPortal.apiKey}</code>
                  <div className="flex items-center gap-2">
                    <CopyButton value={detailPortal.apiKey} label="Copy" />
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => {
                        const p = detailPortal;
                        setDetailPortal(null);
                        setRotateTarget(p);
                      }}
                    >
                      Rotate Key
                    </Button>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Pay-In Callback URL</div>
                <div className="font-mono text-[11.5px] break-all mt-0.5">
                  {detailPortal.payinCallbackUrl || 'Not configured'}
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-[11px] text-[var(--color-text-muted)]">Pay-Out Callback URL</div>
                <div className="font-mono text-[11.5px] break-all mt-0.5">
                  {detailPortal.payoutCallbackUrl || 'Not configured'}
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-2">
              <span>
                Limit: <strong>₹{detailPortal.usedLimit.toLocaleString('en-IN')}</strong> /{' '}
                <strong>₹{detailPortal.currentLimit.toLocaleString('en-IN')}</strong>
              </span>
              <span className="text-[11.5px] text-[var(--color-text-muted)]">
                Created {formatDateTime(detailPortal.createdAt)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Portal Modal */}
      <Modal
        open={!!editingPortal}
        onClose={() => setEditingPortal(null)}
        title={`Edit Portal — ${editingPortal?.name ?? ''}`}
        subtitle={editingPortal?.domain}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingPortal(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveEdit}>
              Save Changes
            </Button>
          </>
        }
      >
        {editingPortal && (
          <div className="flex flex-col gap-3.5 text-[13px]">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Portal Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Manual', 'Automatic'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEditMode(m)}
                    className={`h-9 rounded-xl border font-semibold ${
                      editMode === m ? 'border-[#1d4ed8] bg-indigo-50 text-[#1d4ed8]' : 'border-[var(--color-border)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Min Transaction ({editingPortal.currency})</label>
                <input
                  type="number"
                  value={editMinAmount}
                  onChange={(e) => setEditMinAmount(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Whitelisted IP</label>
                <input
                  type="text"
                  value={editIp}
                  onChange={(e) => setEditIp(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Pay-In Callback URL</label>
              <input
                type="url"
                value={editPayinCb}
                onChange={(e) => setEditPayinCb(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Pay-Out Callback URL</label>
              <input
                type="url"
                value={editPayoutCb}
                onChange={(e) => setEditPayoutCb(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Rotate Key Confirmation Modal */}
      <Modal
        open={!!rotateTarget}
        onClose={() => setRotateTarget(null)}
        title="Rotate Portal API Key?"
        subtitle={rotateTarget?.name}
        maxWidthClass="max-w-md"
        footer={
          rotateTarget && (
            <>
              <Button variant="secondary" onClick={() => setRotateTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                icon={<KeyRound className="w-4 h-4" />}
                onClick={() => {
                  rotatePortalKey(rotateTarget.id);
                  setRotateTarget(null);
                }}
              >
                Confirm Rotate Key
              </Button>
            </>
          )
        }
      >
        <p className="text-[13px] text-[var(--color-text-body)]">
          Rotating the API key for <strong>{rotateTarget?.name}</strong> immediately invalidates{' '}
          <code className="font-mono text-[12px]">{rotateTarget?.apiKey}</code> and issues a fresh key for your demo integration.
        </p>
      </Modal>

      {/* Limit Allocation Modal */}
      <Modal
        open={!!limitTarget}
        onClose={() => setLimitTarget(null)}
        title={`Limit Allocation — ${limitTarget?.name || ''}`}
        subtitle="Set maximum active settlement limit for this portal"
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLimitTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveLimit}>
              Allocate Limit
            </Button>
          </>
        }
      >
        {limitTarget && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex justify-between">
              <span className="text-[var(--color-text-muted)]">Current Used</span>
              <span className="font-bold">₹{limitTarget.usedLimit.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Allocated Portal Limit (₹)</label>
              <input
                type="number"
                value={newLimitInput}
                onChange={(e) => setNewLimitInput(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] font-bold"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Payout Configuration Modal */}
      <Modal
        open={!!payoutTarget}
        onClose={() => setPayoutTarget(null)}
        title={`Payout Configuration — ${payoutTarget?.name || ''}`}
        subtitle="Configure disbursement rails and auto-approval thresholds"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayoutTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSavePayoutConfig}>
              Save Payout Config
            </Button>
          </>
        }
      >
        {payoutTarget && (
          <div className="flex flex-col gap-4 text-[13px]">
            <label className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between cursor-pointer">
              <span className="font-bold">Enable Payout Disbursements</span>
              <input
                type="checkbox"
                checked={payoutEnabled}
                onChange={(e) => setPayoutEnabled(e.target.checked)}
                className="w-4 h-4"
              />
            </label>

            <div>
              <div className="text-[12px] font-semibold mb-1.5">Allowed Payout Modes</div>
              <div className="flex flex-wrap gap-2">
                {PAYOUT_RAIL_OPTIONS.map((m) => {
                  const active = payoutModes.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => togglePayoutMode(m)}
                      className={`px-3 py-1.5 rounded-lg border text-[12px] font-semibold ${
                        active
                          ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                          : 'bg-[var(--color-bg-card)] border-[var(--color-border)] text-[var(--color-text-muted)]'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Min Payout</label>
                <input
                  type="number"
                  value={payoutMin}
                  onChange={(e) => setPayoutMin(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Max Payout</label>
                <input
                  type="number"
                  value={payoutMax}
                  onChange={(e) => setPayoutMax(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Auto-Approve Up To</label>
                <input
                  type="number"
                  value={payoutAutoLimit}
                  onChange={(e) => setPayoutAutoLimit(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)]"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
