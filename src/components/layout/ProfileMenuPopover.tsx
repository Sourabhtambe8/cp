import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Bell, ChevronRight, LogOut, Settings, User } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

interface ProfileMenuPopoverProps {
  onClose: () => void;
  onOpenNotifications: () => void;
  onRequestLogout: () => void;
}

export const ProfileMenuPopover: React.FC<ProfileMenuPopoverProps> = ({
  onClose,
  onOpenNotifications,
  onRequestLogout,
}) => {
  const {
    activeRole,
    activeAccount,
    partnerName,
    partnerRole,
    darkMode,
    switchAccount,
    scheduleHeadLogout,
    headPayinOnline,
  } = usePartner();
  const navigate = useNavigate();

  const profileRoute =
    activeRole === 'chief'
      ? '/chief/sharedUserProfile'
      : activeRole === 'head'
      ? '/head/sharedUserProfile'
      : '/commerce-partner/view-profile-compart';

  const settingsRoute =
    activeRole === 'chief'
      ? '/chief/limit'
      : activeRole === 'head'
      ? '/head/override-currency-management'
      : '/commerce-partner/currency-allotment';

  const demoAccounts = [
    { label: 'CP', sub: 'cp@demo.com' },
    { label: 'Chief', sub: 'cc@demo.com' },
    { label: 'Chief 2', sub: 'cctest@gmail.com' },
    { label: 'Head', sub: 'hd@demo.com' },
  ];

  return (
    <div className="w-[260px] rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]">
        <div className="text-[13.5px] font-bold text-[var(--color-text-main)]">{partnerName}</div>
        <div className="text-[11.5px] text-[var(--color-text-muted)]">
          {partnerRole} · {activeAccount.email}
        </div>
      </div>

      <div className="p-1.5 flex flex-col gap-0.5">
        <button
          type="button"
          onClick={() => {
            onClose();
            navigate(profileRoute);
          }}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-[12.5px] font-medium text-[var(--color-text-main)] hover:bg-[var(--color-hover)] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[var(--color-text-muted)]" />
            My Profile
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            navigate(settingsRoute);
          }}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-[12.5px] font-medium text-[var(--color-text-main)] hover:bg-[var(--color-hover)] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-[var(--color-text-muted)]" />
            Settings
          </span>
          <span className="flex items-center gap-1 text-[11px] text-[var(--color-text-muted)]">
            {darkMode ? 'Dark' : 'Light'} · English
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenNotifications();
          }}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-[12.5px] font-medium text-[var(--color-text-main)] hover:bg-[var(--color-hover)] transition-colors"
        >
          <span className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[var(--color-text-muted)]" />
            Notification
          </span>
          <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
            Allow
            <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
          </span>
        </button>
      </div>

      {/* Quick Multi-Portal Demo Role Switcher */}
      <div className="px-3 py-2 border-t border-[var(--color-border)] bg-[var(--color-bg-surface)]">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
          <ArrowLeftRight className="w-3 h-3" />
          Switch Demo Portal
        </div>
        <div className="grid grid-cols-2 gap-1">
          {demoAccounts.map((acc) => {
            const active = activeAccount.email.toLowerCase() === acc.sub;
            return (
              <button
                key={acc.sub}
                type="button"
                onClick={() => {
                  const target = switchAccount(acc.sub);
                  onClose();
                  navigate(target);
                }}
                className={`px-2 py-1.5 rounded-lg text-left border text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                    : 'bg-[var(--color-bg-card)] text-[var(--color-text-main)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                <div>{acc.label}</div>
                <div className={`text-[9.5px] truncate ${active ? 'text-blue-100' : 'text-[var(--color-text-muted)]'}`}>
                  {acc.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-1.5 border-t border-[var(--color-border)] flex flex-col gap-0.5">
        {activeRole === 'head' && (
          <button
            type="button"
            onClick={() => {
              onClose();
              scheduleHeadLogout();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-semibold transition-colors ${
              headPayinOnline
                ? 'text-amber-600 hover:bg-amber-50'
                : 'text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            <span>Clock Out & Logout (5m)</span>
            <span className="text-[10px] opacity-80">{headPayinOnline ? 'Payin ON' : 'Ready'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestLogout();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
};
