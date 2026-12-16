import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe, MessageSquare, Receipt, Search } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge, statusTone } from '../common/Badge';
import { usePartner } from '../../services/partnerStore';
import { formatCompactCurrency } from '../../utils/formatters';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const CP_ROUTES = [
  { label: 'Live Status Dashboard', path: '/commerce-partner/commerce-dashboard' },
  { label: 'Thread Management', path: '/commerce-partner/thread' },
  { label: 'Resend-webhook / Transactions', path: '/commerce-partner/resend-webhook' },
  { label: 'Add Portal', path: '/commerce-partner/portal/add' },
  { label: 'Manage Portal', path: '/commerce-partner/portal/manage' },
  { label: 'Chat System', path: '/commerce-partner/chat' },
  { label: 'Funds Report (Manual Fund Management)', path: '/commerce-partner/reports/fund' },
  { label: 'Balance Report', path: '/commerce-partner/reports/portal-report' },
  { label: 'Profile Overview', path: '/commerce-partner/view-profile-compart' },
  { label: 'Currency Management', path: '/commerce-partner/currency-allotment' },
  { label: 'Link Generator', path: '/commerce-partner/link-generator' },
  { label: 'API Documentation', path: '/commerce-partner/api-documentation' },
  { label: 'Balance Request', path: '/commerce-partner/limit-logs' },
];

const CHIEF_ROUTES = [
  { label: 'Chief Dashboard', path: '/chief/dashboard' },
  { label: 'Add Manager', path: '/chief/manager/add' },
  { label: 'Manage Manager', path: '/chief/manager/manage' },
  { label: 'Add Head', path: '/chief/head/add' },
  { label: 'Manage Head', path: '/chief/head/manage' },
  { label: 'Pending Branch Approval', path: '/chief/head/pending-auto' },
  { label: 'Branch Distribution', path: '/chief/head/allocation' },
  { label: 'Add Affiliate', path: '/chief/add-affiliate' },
  { label: 'Balance Report', path: '/chief/reports/balance-report' },
  { label: 'Payin Payout Report', path: '/chief/reports/payin-payout-report' },
  { label: 'Chats', path: '/chief/chat' },
  { label: 'View Profile', path: '/chief/sharedUserProfile' },
  { label: 'Balance Management', path: '/chief/limit' },
  { label: 'Balance Request', path: '/chief/limit-logs' },
  { label: 'Resolved Notifications', path: '/chief/resolved-notification' },
];

const HEAD_ROUTES = [
  { label: 'New Dashboard (My Workspace)', path: '/head/New-dashboard' },
  { label: 'Classic Dashboard', path: '/head/dashboard' },
  { label: 'Inventory Management', path: '/head/inventory-management' },
  { label: 'Recycle Management', path: '/head/recycle-management' },
  { label: 'Chats', path: '/head/chat' },
  { label: 'Add Branch', path: '/head/branch/add' },
  { label: 'Manage Branch', path: '/head/branch/manage' },
  { label: 'Payin Status', path: '/head/reports/funds/payin/bank' },
  { label: 'Payout Status', path: '/head/reports/funds/payout/payout' },
  { label: 'Balance Report', path: '/head/reports/balance-report' },
  { label: 'Payin Payout Report', path: '/head/reports/payin-payout-report' },
  { label: 'Profile Overview', path: '/head/sharedUserProfile' },
  { label: 'Currency Management', path: '/head/override-currency-management' },
  { label: 'Balance Management', path: '/head/limit' },
  { label: 'Balance Request', path: '/head/limit-logs' },
  { label: 'Resolved Notification', path: '/head/resolved-notification' },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const { activeRole, transactions, portals, threads } = usePartner();
  const navigate = useNavigate();

  const routeList =
    activeRole === 'chief' ? CHIEF_ROUTES : activeRole === 'head' ? HEAD_ROUTES : CP_ROUTES;

  const q = query.trim().toLowerCase();

  const matchedRoutes = useMemo(
    () => (q ? routeList.filter((r) => r.label.toLowerCase().includes(q)) : routeList.slice(0, 6)),
    [q, routeList]
  );

  const matchedTx = useMemo(
    () =>
      q
        ? transactions
            .filter(
              (t) =>
                t.displayId.toLowerCase().includes(q) ||
                t.utr.toLowerCase().includes(q) ||
                t.portalName.toLowerCase().includes(q) ||
                t.userId.toLowerCase().includes(q)
            )
            .slice(0, 5)
        : transactions.slice(0, 3),
    [q, transactions]
  );

  const matchedPortals = useMemo(
    () =>
      q
        ? portals.filter((p) => p.name.toLowerCase().includes(q) || p.domain.toLowerCase().includes(q)).slice(0, 4)
        : [],
    [q, portals]
  );

  const matchedThreads = useMemo(
    () =>
      q
        ? threads.filter(
            (t) =>
              t.threadCode.toLowerCase().includes(q) ||
              t.queryMessage.toLowerCase().includes(q) ||
              t.portalName.toLowerCase().includes(q)
          )
        : [],
    [q, threads]
  );

  const go = (path: string) => {
    onClose();
    setQuery('');
    navigate(path);
  };

  return (
    <Modal open={open} onClose={onClose} title="Quick Search" subtitle="Jump to any page, transaction, UTR, portal, or thread" maxWidthClass="max-w-2xl">
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Display ID, UTR, User ID, portal, or page..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px] text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="mt-4 flex flex-col gap-4 max-h-[55vh] overflow-y-auto">
        {matchedTx.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
              Transactions
            </div>
            <div className="flex flex-col gap-1">
              {matchedTx.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => go('/commerce-partner/resend-webhook')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Receipt className="w-4 h-4 text-[#1d4ed8]" />
                    <div>
                      <div className="text-[12.5px] font-bold text-[var(--color-text-main)]">
                        {t.displayId} · {t.portalName}
                      </div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">
                        UTR: {t.utr} · {t.userId}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-bold tabular-nums">{formatCompactCurrency(t.amount, t.currency)}</span>
                    <Badge tone={statusTone(t.reviewStatus)}>{t.reviewStatus}</Badge>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {matchedThreads.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
              Threads
            </div>
            <div className="flex flex-col gap-1">
              {matchedThreads.map((thr) => (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => go('/commerce-partner/chat')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-[12.5px] font-bold">{thr.threadCode} · {thr.portalName}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">{thr.queryMessage}</div>
                    </div>
                  </div>
                  <Badge tone={statusTone(thr.status)}>{thr.status}</Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {matchedPortals.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
              Portals
            </div>
            <div className="flex flex-col gap-1">
              {matchedPortals.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => go('/commerce-partner/portal/manage')}
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-teal-600" />
                    <div>
                      <div className="text-[12.5px] font-bold">{p.name}</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">{p.domain}</div>
                    </div>
                  </div>
                  <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
            Navigation Pages
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {matchedRoutes.map((r) => (
              <button
                key={r.path}
                type="button"
                onClick={() => go(r.path)}
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[12px] font-medium text-[var(--color-text-main)]"
              >
                <span className="truncate">{r.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--color-text-muted)] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};
