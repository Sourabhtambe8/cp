import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft,
  Bitcoin,
  CheckCheck,
  CheckCircle2,
  Clock,
  Landmark,
  LayoutGrid,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { Drawer } from '../common/Drawer';
import { usePartner } from '../../services/partnerStore';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: 'All', label: 'All', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { id: 'UPI', label: 'UPI', icon: <Smartphone className="w-3.5 h-3.5" /> },
  { id: 'Bank', label: 'Bank', icon: <Landmark className="w-3.5 h-3.5" /> },
  { id: 'Payout', label: 'Payout', icon: <Wallet className="w-3.5 h-3.5" /> },
  { id: 'AANI', label: 'AANI', icon: <Wallet className="w-3.5 h-3.5" /> },
  { id: 'Crypto', label: 'Crypto', icon: <Bitcoin className="w-3.5 h-3.5" /> },
] as const;

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, refreshNotifications, pushToast } =
    usePartner();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [soundAlerts, setSoundAlerts] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const navigate = useNavigate();

  const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);
  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? notifications
        : notifications.filter((n) => n.category === activeCategory),
    [activeCategory, notifications]
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Notifications"
      badge={
        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {unreadCount}
        </span>
      }
      headerActions={
        <>
          <button
            type="button"
            onClick={refreshNotifications}
            title="Refresh notifications"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11.5px] font-medium rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            title="Alert settings"
            aria-label="Alert settings"
            className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </>
      }
    >
      <div className="p-4 flex flex-col gap-3">
        {showSettings && (
          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[12px]">
            <div>
              <div className="font-semibold text-[var(--color-text-main)]">Real-time Alert Sound</div>
              <div className="text-[11px] text-[var(--color-text-muted)]">Play chime on new Payin/Payout holds</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSoundAlerts((s) => !s);
                pushToast({ type: 'info', title: !soundAlerts ? 'Alerts Enabled' : 'Alerts Muted' });
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                soundAlerts ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {soundAlerts ? 'On' : 'Muted'}
            </button>
          </div>
        )}

        {/* Filter by fund type */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by fund type">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-[var(--color-bg-surface)] text-[var(--color-text-body)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            Earlier
          </span>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1d4ed8] hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all as read
          </button>
        </div>

        {/* Feed */}
        <div className="flex flex-col gap-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-[var(--color-text-muted)]">
              No notifications in {activeCategory}.
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id);
                  onClose();
                  navigate(n.targetRoute);
                }}
                className={`p-3 rounded-xl border cursor-pointer transition-colors ${
                  n.unread
                    ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200/70 dark:border-indigo-900'
                    : 'bg-[var(--color-bg-card)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[12px] font-bold text-[var(--color-text-main)]">
                    {n.kind === 'approved' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : n.category === 'UPI' ? (
                      <ArrowDownLeft className="w-4 h-4 text-sky-500 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>{n.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {n.unread && <span className="w-2 h-2 rounded-full bg-[#1d4ed8]" title="Unread" />}
                    <span className="text-[11px] text-[var(--color-text-muted)]" title={n.fullTimestamp}>
                      {n.timestampLabel}
                    </span>
                  </div>
                </div>
                <p className="text-[12px] text-[var(--color-text-body)] mt-1 break-words">{n.message}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--color-text-muted)]">
                  <span>{n.category}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="text-center text-[11.5px] text-[var(--color-text-muted)] pt-3 pb-2 border-t border-[var(--color-border)]">
          You&apos;re all caught up
        </div>
      </div>
    </Drawer>
  );
};
