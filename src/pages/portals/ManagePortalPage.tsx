import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  Globe2,
  LayoutGrid,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CopyButton } from '../../components/common/CopyButton';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Portal } from '../../types';

export const ManagePortalPage: React.FC = () => {
  const { portals, togglePortalStatus, updatePortal } = usePartner();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [editingPortal, setEditingPortal] = useState<Portal | null>(null);
  const [editMinAmount, setEditMinAmount] = useState('');
  const [editIp, setEditIp] = useState('');

  const filtered = useMemo(
    () =>
      portals.filter((p) => {
        if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return p.name.toLowerCase().includes(q) || p.domain.toLowerCase().includes(q);
        }
        return true;
      }),
    [portals, search, statusFilter]
  );

  const openEditModal = (portal: Portal) => {
    setEditingPortal(portal);
    setEditMinAmount(String(portal.minTransactionAmount));
    setEditIp(portal.whitelistedIp);
  };

  const handleSaveEdit = () => {
    if (!editingPortal) return;
    updatePortal(editingPortal.id, {
      minTransactionAmount: Math.max(1, Number(editMinAmount) || 100),
      whitelistedIp: editIp.trim() || '127.0.0.1',
    });
    setEditingPortal(null);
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
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Portal Name"
                className="h-9 pl-9 pr-3 w-52 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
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
                <th className="py-3 px-4 font-bold">Portal Name</th>
                <th className="py-3 px-4 font-bold">Portal</th>
                <th className="py-3 px-4 font-bold">Mode</th>
                <th className="py-3 px-4 font-bold">Verified</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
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
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--color-hover)]">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[var(--color-text-main)]">{p.name}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">
                        Min {p.currency} {p.minTransactionAmount} · {p.transactionCount} txns
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px]">{p.domain}</span>
                        <CopyButton value={p.domain} />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone={statusTone(p.mode)}>{p.mode}</Badge>
                    </td>
                    <td className="py-3.5 px-4">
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
                    <td className="py-3.5 px-4">
                      <Badge tone={statusTone(p.status)} dot>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          size="xs"
                          variant="secondary"
                          icon={<Settings className="w-3.5 h-3.5" />}
                          onClick={() => openEditModal(p)}
                        >
                          Configure
                        </Button>
                        <Button
                          size="xs"
                          variant={p.status === 'Active' ? 'danger' : 'success'}
                          onClick={() => togglePortalStatus(p.id)}
                        >
                          {p.status === 'Active' ? 'Pause' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!editingPortal}
        onClose={() => setEditingPortal(null)}
        title={`Configure ${editingPortal?.name ?? 'Portal'}`}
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
          <div className="flex flex-col gap-4 text-[13px]">
            <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#1d4ed8]" />
                Portal Mode &amp; HSM
              </span>
              <div className="flex items-center gap-2">
                <Badge tone={statusTone(editingPortal.mode)}>{editingPortal.mode}</Badge>
                <Badge tone={editingPortal.hsmSecurity ? 'success' : 'neutral'}>
                  {editingPortal.hsmSecurity ? 'HSM Enabled' : 'Standard'}
                </Badge>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Minimum Transaction Amount ({editingPortal.currency})</label>
              <input
                type="number"
                value={editMinAmount}
                onChange={(e) => setEditMinAmount(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Whitelisted Domain IP</label>
              <input
                type="text"
                value={editIp}
                onChange={(e) => setEditIp(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] font-mono"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
