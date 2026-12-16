import React, { useMemo, useState } from 'react';
import { Bell, Eye, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ResolvedPercentageNotification } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const SharedResolvedNotificationsPage: React.FC = () => {
  const { activeRole, resolvedNotifications, pushToast } = usePartner();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ResolvedPercentageNotification | null>(null);

  const visibleItems = useMemo(() => {
    const base = activeRole === 'head' ? [] : resolvedNotifications;
    const q = search.trim().toLowerCase();
    return base.filter(
      (item) =>
        !q ||
        item.displayId.toLowerCase().includes(q) ||
        item.actorName.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
    );
  }, [activeRole, resolvedNotifications, search]);

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">
              Resolved Percentage Change Requests
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[12px] font-bold">
              {visibleItems.length} Resolved
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => pushToast({ type: 'info', title: 'Notifications Refreshed' })}
            className="h-9 px-3 rounded-xl"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </Button>
        </div>

        <p className="text-[12.5px] text-[var(--color-text-muted)] mb-4">
          Approved change requests and their blocker resolution history
        </p>

        <div className="relative max-w-md mb-5">
          <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search By DisplayId..."
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
          />
        </div>

        {visibleItems.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-surface)]">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] mx-auto flex items-center justify-center mb-3">
              <Bell className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="text-[14.5px] font-bold text-[var(--color-text-main)]">No resolved notifications found</div>
            <div className="text-[12.5px] text-[var(--color-text-muted)] mt-1">
              Resolved requests will appear here once available
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[14px] text-[#1d4ed8]">{item.displayId}</span>
                    <Badge tone="info">{item.actorRole}</Badge>
                    <Badge
                      tone={
                        item.status === 'Applied'
                          ? 'success'
                          : item.status === 'Pending'
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {item.status}
                    </Badge>
                    <span className="text-[12px] text-[var(--color-text-muted)]">{formatDateTime(item.createdAt)}</span>
                  </div>
                  <div className="text-[13px] font-semibold text-[var(--color-text-main)] mt-1">
                    {item.actorName} P2P Rate Change: {item.previousRates.p2pPayin}% → {item.newRates.p2pPayin}%
                  </div>
                  {item.blockerNote && (
                    <div className="flex items-center gap-1.5 text-[12px] text-amber-700 mt-1">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.blockerNote}</span>
                    </div>
                  )}
                </div>

                <Button type="button" variant="secondary" onClick={() => setSelected(item)} className="h-9 px-3.5 rounded-xl shrink-0">
                  <Eye className="w-4 h-4" />
                  <span>View</span>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Rate Change Details · ${selected?.displayId || ''}`}
        subtitle={`${selected?.actorRole || ''} · ${selected?.actorName || ''}`}
      >
        {selected && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Previous P2P Rates</div>
                <div className="mt-1 font-semibold">
                  Payin {selected.previousRates.p2pPayin}% · Payout {selected.previousRates.p2pPayout}% · FTT {selected.previousRates.p2pFtt}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200">
                <div className="text-[11px] font-bold uppercase text-[#1d4ed8]">Requested P2P Rates</div>
                <div className="mt-1 font-bold text-[#1d4ed8]">
                  Payin {selected.newRates.p2pPayin}% · Payout {selected.newRates.p2pPayout}% · FTT {selected.newRates.p2pFtt}%
                </div>
              </div>
            </div>
            {selected.blockerNote && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[12.5px]">
                <strong>Blocker Resolution Required:</strong> {selected.blockerNote}
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button type="button" variant="secondary" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
