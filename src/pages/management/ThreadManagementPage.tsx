import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MoreVertical,
  Search,
  XCircle,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../../components/common/Badge';
import { PaginationBar } from '../../components/common/PaginationBar';
import { exportToCsv } from '../../utils/exportCsv';
import { formatDateTime } from '../../utils/formatters';

export const ThreadManagementPage: React.FC = () => {
  const { threads, portals, updateThreadStatus, pushToast } = usePartner();
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<'ALL' | 'PAYIN' | 'PAYOUT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'Pending' | 'Resolved' | 'Rejected'>('Pending');
  const [portalFilter, setPortalFilter] = useState<string>('ALL');
  const [autoRefresh, setAutoRefresh] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      total: threads.length,
      pending: threads.filter((t) => t.status === 'Pending').length,
      resolved: threads.filter((t) => t.status === 'Resolved').length,
      rejected: threads.filter((t) => t.status === 'Rejected').length,
    }),
    [threads]
  );

  const filtered = useMemo(
    () =>
      threads.filter((t) => {
        if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
        if (t.status !== statusFilter) return false;
        if (portalFilter !== 'ALL' && t.portalName !== portalFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.threadCode.toLowerCase().includes(q) ||
            t.portalName.toLowerCase().includes(q) ||
            t.queryMessage.toLowerCase().includes(q) ||
            t.transactionId.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [portalFilter, search, statusFilter, threads, typeFilter]
  );

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  const handleDownload = () => {
    exportToCsv(
      'lazerpay-threads.csv',
      ['Thread ID', 'Type', 'Portal', 'Query Message', 'Created', 'Status', 'Resolved Message'],
      filtered.map((t) => [
        t.threadCode,
        t.type,
        t.portalName,
        t.queryMessage,
        formatDateTime(t.createdAt),
        t.status,
        t.resolvedMessage || '',
      ])
    );
    pushToast({ type: 'success', title: 'Threads Exported', description: `${filtered.length} thread(s) saved as CSV.` });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Filter Toolbar matching step_28_shot_2.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[var(--color-text-muted)] uppercase">Type:</span>
            <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 bg-[var(--color-bg-surface)]">
              {(['ALL', 'PAYIN', 'PAYOUT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-md text-[12px] font-bold transition-colors ${
                    typeFilter === t
                      ? 'bg-indigo-100 text-[#1d4ed8] dark:bg-indigo-950 dark:text-indigo-300'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[var(--color-text-muted)] uppercase">Status:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'Pending', dot: 'bg-amber-500', active: 'bg-amber-100 text-amber-800 border-amber-300' },
                  { id: 'Resolved', dot: 'bg-emerald-500', active: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
                  { id: 'Rejected', dot: 'bg-rose-500', active: 'bg-rose-100 text-rose-800 border-rose-300' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(s.id);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-semibold transition-colors ${
                    statusFilter === s.id
                      ? s.active
                      : 'bg-[var(--color-bg-card)] border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                  {s.id}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-[12px] text-[var(--color-text-muted)]">Auto Refresh :</span>
            <select
              value={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
            >
              <option value="">Select interval</option>
              <option value="10">10 sec</option>
              <option value="20">20 sec</option>
              <option value="30">30 sec</option>
              <option value="60">60 sec</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={portalFilter}
            onChange={(e) => {
              setPortalFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] min-w-[160px]"
          >
            <option value="ALL">All Portals</option>
            {portals.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>

          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search threads..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            title="Download CSV"
            aria-label="Download threads CSV"
            className="w-9 h-9 rounded-xl border border-[var(--color-border)] inline-flex items-center justify-center hover:bg-[var(--color-hover)]"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 KPI Cards matching step_28_shot_2.png */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-indigo-200/70 shadow-card flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Total Threads
            </div>
            <div className="text-[24px] font-extrabold text-[#1d4ed8] tabular-nums mt-1">{counts.total}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-amber-200/70 shadow-card flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Pending
            </div>
            <div className="text-[24px] font-extrabold text-amber-600 tabular-nums mt-1">{counts.pending}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-emerald-200/70 shadow-card flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Resolved
            </div>
            <div className="text-[24px] font-extrabold text-emerald-600 tabular-nums mt-1">{counts.resolved}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--color-bg-card)] border border-rose-200/70 shadow-card flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Rejected
            </div>
            <div className="text-[24px] font-extrabold text-rose-600 tabular-nums mt-1">{counts.rejected}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Threads Table */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-indigo-50/70 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
              <tr>
                <th className="py-3 px-4 font-bold">Thread ID</th>
                <th className="py-3 px-4 font-bold">Type</th>
                <th className="py-3 px-4 font-bold">Portal</th>
                <th className="py-3 px-4 font-bold">Query Message</th>
                <th className="py-3 px-4 font-bold">Created</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Resolved Message</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[var(--color-text-muted)]">
                    No {statusFilter.toLowerCase()} threads match your filters.
                  </td>
                </tr>
              ) : (
                paged.map((thr) => (
                  <tr
                    key={thr.id}
                    onClick={() => navigate(`/commerce-partner/chat?thread=${thr.threadCode}`)}
                    className="hover:bg-[var(--color-hover)] cursor-pointer"
                  >
                    <td className="py-3 px-4 font-extrabold text-[#1d4ed8]">{thr.threadCode}</td>
                    <td className="py-3 px-4">
                      <Badge tone={thr.type === 'PAYIN' ? 'success' : 'danger'}>{thr.type}</Badge>
                    </td>
                    <td className="py-3 px-4 font-semibold">{thr.portalName}</td>
                    <td className="py-3 px-4 max-w-xs truncate">{thr.queryMessage}</td>
                    <td className="py-3 px-4 text-[11.5px] whitespace-nowrap">{formatDateTime(thr.createdAt)}</td>
                    <td className="py-3 px-4">
                      <Badge tone={statusTone(thr.status)}>{thr.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-[var(--color-text-muted)]">
                      {thr.resolvedMessage || thr.status}
                    </td>
                    <td className="py-3 px-4 text-right relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setOpenActionId((id) => (id === thr.id ? null : thr.id))}
                        aria-label={`Actions for ${thr.threadCode}`}
                        className="p-1.5 rounded-lg hover:bg-[var(--color-hover)]"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openActionId === thr.id && (
                        <div className="absolute right-4 mt-1 w-44 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-1 z-20 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenActionId(null);
                              navigate(`/commerce-partner/chat?thread=${thr.threadCode}`);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg text-[12px] hover:bg-[var(--color-hover)] font-medium"
                          >
                            Open in Chat System
                          </button>
                          {thr.status !== 'Resolved' && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionId(null);
                                updateThreadStatus(thr.id, 'Resolved', 'Fund Received & Verified');
                              }}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] hover:bg-emerald-50 text-emerald-700 font-semibold"
                            >
                              Mark Resolved
                            </button>
                          )}
                          {thr.status !== 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionId(null);
                                updateThreadStatus(thr.id, 'Rejected', 'Rejected from Thread Desk');
                              }}
                              className="w-full px-3 py-1.5 rounded-lg text-[12px] hover:bg-rose-50 text-rose-700 font-semibold"
                            >
                              Reject Thread
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          pageSizeOptions={[5, 10, 20, 50]}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="threads"
        />
      </div>
    </div>
  );
};
