import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Clock,
  Globe,
  Menu,
  Search,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { usePartner } from '../../services/partnerStore';
import { formatCurrency, formatDurationHms } from '../../utils/formatters';
import { TimezoneHubPopover } from './TimezoneHubPopover';
import { ProfileMenuPopover } from './ProfileMenuPopover';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onRequestLogout: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMobileMenu,
  onOpenSearch,
  onOpenNotifications,
  onRequestLogout,
}) => {
  const {
    activeRole,
    activeAccount,
    metrics,
    notifications,
    workSeconds,
    headPayinOnline,
    headCooldownSec,
    headScheduledLogoutSec,
    toggleHeadPayin,
  } = usePartner();
  const [openPopover, setOpenPopover] = useState<'tz' | 'profile' | null>(null);
  const navigate = useNavigate();
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const pills =
    activeRole === 'chief'
      ? [
          {
            label: 'Payin',
            value: formatCurrency(metrics.payin, 'INR'),
            dot: 'bg-emerald-500',
            pill: 'bg-emerald-50/90 border-emerald-200/80 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
            to: '/chief/reports/payin-payout-report',
          },
          {
            label: 'Payout',
            value: formatCurrency(metrics.payout, 'INR'),
            dot: 'bg-amber-500',
            pill: 'bg-amber-50/90 border-amber-200/80 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
            to: '/chief/reports/payin-payout-report',
          },
          {
            label: 'Reward',
            value: formatCurrency(metrics.royalty, 'INR'),
            dot: 'bg-rose-500',
            pill: 'bg-rose-50/90 border-rose-200/80 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200',
            to: '/chief/limit',
          },
          {
            label: 'Balance',
            value: formatCurrency(metrics.balance, 'INR'),
            dot: 'bg-indigo-600',
            pill: 'bg-indigo-50/90 border-indigo-200/80 text-indigo-950 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-200',
            to: '/chief/reports/balance-report',
          },
        ]
      : activeRole === 'head'
      ? [
          {
            label: 'Payin',
            value: formatCurrency(metrics.payin, 'INR'),
            dot: 'bg-emerald-500',
            pill: 'bg-emerald-50/90 border-emerald-200/80 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
            to: '/head/reports/funds/payin/bank',
          },
          {
            label: 'Payout',
            value: formatCurrency(metrics.payout, 'INR'),
            dot: 'bg-amber-500',
            pill: 'bg-amber-50/90 border-amber-200/80 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
            to: '/head/reports/funds/payout/payout',
          },
          {
            label: 'Reward',
            value: formatCurrency(metrics.royalty, 'INR'),
            dot: 'bg-rose-500',
            pill: 'bg-rose-50/90 border-rose-200/80 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200',
            to: '/head/limit',
          },
          {
            label: 'Exposure',
            value: formatCurrency(metrics.exposure, 'INR'),
            dot: 'bg-sky-500',
            pill: 'bg-sky-50/90 border-sky-200/80 text-sky-950 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200',
            to: '/head/limit',
          },
          {
            label: 'Balance',
            value: formatCurrency(metrics.balance, 'INR'),
            dot: 'bg-indigo-600',
            pill: 'bg-indigo-50/90 border-indigo-200/80 text-indigo-950 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-200',
            to: '/head/reports/balance-report',
          },
        ]
      : [
          {
            label: 'Payin',
            value: formatCurrency(metrics.payin, 'INR'),
            dot: 'bg-emerald-500',
            pill: 'bg-emerald-50/90 border-emerald-200/80 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200',
            to: '/commerce-partner/resend-webhook',
          },
          {
            label: 'Payout',
            value: formatCurrency(metrics.payout, 'INR'),
            dot: 'bg-amber-500',
            pill: 'bg-amber-50/90 border-amber-200/80 text-amber-950 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200',
            to: '/commerce-partner/reports/fund',
          },
          {
            label: 'Royalty',
            value: formatCurrency(metrics.royalty, 'INR'),
            dot: 'bg-rose-500',
            pill: 'bg-rose-50/90 border-rose-200/80 text-rose-950 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200',
            to: '/commerce-partner/reports/portal-report',
          },
          {
            label: 'Exposure',
            value: formatCurrency(metrics.exposure, 'INR'),
            dot: 'bg-sky-500',
            pill: 'bg-sky-50/90 border-sky-200/80 text-sky-950 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200',
            to: '/commerce-partner/limit-logs',
          },
          {
            label: 'Balance',
            value: formatCurrency(metrics.balance, 'INR'),
            dot: 'bg-indigo-600',
            pill: 'bg-indigo-50/90 border-indigo-200/80 text-indigo-950 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-200',
            to: '/commerce-partner/reports/portal-report',
          },
        ];

  return (
    <header
      role="banner"
      className="sticky top-0 z-30 h-[72px] bg-[var(--color-bg-card)] border-b border-[var(--color-border)] px-3 lg:px-5 flex items-center justify-between gap-3"
    >
      {/* Left: Hamburger + Brand */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg border border-[var(--color-border)] text-[var(--color-text-body)] hover:bg-[var(--color-hover)]"
        >
          <Menu className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => navigate(activeAccount.dashboardRoute)}
          className="focus:outline-none"
        >
          <Logo variant="header" />
        </button>
      </div>

      {/* Center: 5 Metric Pills */}
      <div className="hidden md:flex items-center gap-2 overflow-x-auto py-1">
        {pills.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => navigate(p.to)}
            className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-full border text-[11.5px] lg:text-[12px] font-semibold whitespace-nowrap transition-transform hover:-translate-y-0.5 ${p.pill}`}
          >
            <span className={`w-2 h-2 rounded-full ${p.dot}`} />
            <span className="opacity-75 font-medium">{p.label}</span>
            <span className="font-bold tabular-nums">{p.value}</span>
          </button>
        ))}
      </div>

      {/* Right: Head Payin Toggle, Search, Notifications, Work Timer + Timezone Hub, Profile */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0 relative" ref={popoverRef}>
        {activeRole === 'head' && (
          <button
            type="button"
            onClick={toggleHeadPayin}
            aria-label="Toggle live payin status"
            className={`hidden sm:inline-flex items-center gap-2 h-8 sm:h-9 px-3 rounded-full border text-[12px] font-bold transition-colors ${
              headPayinOnline
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300'
                : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] text-[var(--color-text-main)]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${headPayinOnline ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-900 dark:bg-slate-400'}`} />
            <span className="tabular-nums">
              {headPayinOnline
                ? 'Payin ON'
                : headCooldownSec > 0
                ? `Payin · ${formatDurationHms(headCooldownSec).slice(3)} · OFF`
                : 'Payin OFF'}
            </span>
            <span
              className={`w-7 h-4 rounded-full p-0.5 transition-colors inline-flex items-center ${
                headPayinOnline ? 'bg-emerald-600 justify-end' : 'bg-slate-800 dark:bg-slate-600 justify-start'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-white" />
            </span>
          </button>
        )}

        {activeRole === 'head' && headScheduledLogoutSec > 0 && (
          <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold tabular-nums">
            <Clock className="w-3 h-3" />
            LOGOUT IN {formatDurationHms(headScheduledLogoutSec)}
          </span>
        )}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search"
          title="Quick Search"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-[var(--color-text-body)] hover:bg-[var(--color-hover)] transition-colors"
        >
          <Search className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications (${unreadCount} unread)`}
          title="Notifications"
          className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-[var(--color-text-body)] hover:bg-[var(--color-hover)] transition-colors"
        >
          <Bell className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold inline-flex items-center justify-center ring-2 ring-[var(--color-bg-card)]">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpenPopover((p) => (p === 'tz' ? null : 'tz'))}
          aria-label="Work time and global timezone hub"
          className="h-8 sm:h-9 px-2 sm:px-3 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] hover:bg-[var(--color-hover)] inline-flex items-center gap-1.5 sm:gap-2 text-[12px] font-bold text-[var(--color-text-main)] tabular-nums transition-colors"
        >
          <span className="hidden sm:inline">{formatDurationHms(workSeconds)}</span>
          <Globe className="w-4 h-4 text-[var(--color-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => setOpenPopover((p) => (p === 'profile' ? null : 'profile'))}
          aria-label="Open profile menu"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[11.5px] sm:text-[12px] font-bold inline-flex items-center justify-center shadow-sm transition-colors"
        >
          {activeAccount.initials}
        </button>

        {openPopover === 'tz' && (
          <div className="absolute right-0 top-[52px] z-50">
            <TimezoneHubPopover onClose={() => setOpenPopover(null)} onRequestLogout={onRequestLogout} />
          </div>
        )}

        {openPopover === 'profile' && (
          <div className="absolute right-0 top-[52px] z-50">
            <ProfileMenuPopover
              onClose={() => setOpenPopover(null)}
              onOpenNotifications={onOpenNotifications}
              onRequestLogout={onRequestLogout}
            />
          </div>
        )}
      </div>
    </header>
  );
};
