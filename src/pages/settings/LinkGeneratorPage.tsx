import React, { useMemo, useState } from 'react';
import { Ban, Link2, QrCode, Search } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { LinkTransactionPanel } from '../../components/forms/LinkTransactionPanel';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CopyButton } from '../../components/common/CopyButton';
import { Modal } from '../../components/common/Modal';
import { PaginationBar } from '../../components/common/PaginationBar';
import { GeneratedLink } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const LinkGeneratorPage: React.FC = () => {
  const { links, revokeLink } = usePartner();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Used' | 'Expired' | 'Revoked'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [qrLink, setQrLink] = useState<GeneratedLink | null>(null);

  const filtered = useMemo(
    () =>
      links.filter((l) => {
        if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            l.linkCode.toLowerCase().includes(q) ||
            l.alias.toLowerCase().includes(q) ||
            l.portalName.toLowerCase().includes(q) ||
            l.userId.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [links, search, statusFilter]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center">
          <Link2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] font-bold">Link Generator</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Generate shareable Pay-In / Pay-Out checkout links and manage active links.
          </p>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="links"
        />
      </div>

      {/* Same exact Transaction Configuration form as Dashboard Link Transaction */}
      <LinkTransactionPanel showViewAllLinks={false} />

      {/* Generated Links Table */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold">All Generated Links</h2>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-[#1d4ed8] text-[11px] font-bold">
              {filtered.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alias, code, user..."
                className="h-9 pl-9 pr-3 w-56 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
            >
              <option value="ALL">All Status</option>
              <option value="Active">Active</option>
              <option value="Used">Used</option>
              <option value="Expired">Expired</option>
              <option value="Revoked">Revoked</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[var(--color-bg-surface)] text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="py-3 px-4 font-bold">Code / Alias</th>
                <th className="py-3 px-4 font-bold">Type &amp; Portal</th>
                <th className="py-3 px-4 font-bold">Currency &amp; Mode</th>
                <th className="py-3 px-4 font-bold">User</th>
                <th className="py-3 px-4 font-bold">Expiry</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.map((l) => (
                <tr key={l.id} className="hover:bg-[var(--color-hover)]">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#1d4ed8]">{l.linkCode}</div>
                    <div className="text-[11.5px] text-[var(--color-text-muted)]">{l.alias}</div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge tone={l.type === 'Pay In' ? 'success' : 'danger'}>{l.type}</Badge>
                    <span className="ml-2 font-semibold">{l.portalName}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold">{l.currency}</span> · {l.mode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold">{l.userId}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">{l.userType}</div>
                  </td>
                  <td className="py-3 px-4 text-[11.5px]">
                    <div>{l.expireMinutes} mins</div>
                    <div className="text-[var(--color-text-muted)]">{formatDateTime(l.expiresAt)}</div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge tone={statusTone(l.status)} dot>
                      {l.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <CopyButton value={l.url} label="Copy" />
                      <Button
                        size="xs"
                        variant="secondary"
                        icon={<QrCode className="w-3.5 h-3.5" />}
                        onClick={() => setQrLink(l)}
                      >
                        QR
                      </Button>
                      {l.status === 'Active' && (
                        <Button
                          size="xs"
                          variant="danger"
                          icon={<Ban className="w-3.5 h-3.5" />}
                          onClick={() => revokeLink(l.id)}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="links"
        />
      </div>

      <Modal
        open={!!qrLink}
        onClose={() => setQrLink(null)}
        title={`Share Link ${qrLink?.linkCode || ''}`}
        subtitle={qrLink?.alias}
      >
        {qrLink && (
          <div className="flex flex-col items-center gap-4 py-2">
            {/* Deterministic SVG QR pattern preview */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <svg width="160" height="160" viewBox="0 0 21 21" className="text-slate-900">
                <rect width="21" height="21" fill="white" />
                <path
                  fill="currentColor"
                  d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z M13,1 h7 v7 h-7 z M14,2 v5 h5 v-5 z M15,3 h3 v3 h-3 z M1,13 h7 v7 h-7 z M2,14 v5 h5 v-5 z M3,15 h3 v3 h-3 z M9,2 h2 v2 h-2 z M9,6 h2 v3 h-2 z M10,10 h3 v3 h-3 z M14,10 h2 v2 h-2 z M17,11 h3 v2 h-3 z M9,14 h3 v2 h-3 z M14,15 h3 v3 h-3 z M18,17 h2 v3 h-2 z"
                />
              </svg>
            </div>
            <code className="text-[12px] p-2.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] break-all text-center w-full">
              {qrLink.url}
            </code>
            <CopyButton value={qrLink.url} label="Copy Checkout URL" />
          </div>
        )}
      </Modal>
    </div>
  );
};
