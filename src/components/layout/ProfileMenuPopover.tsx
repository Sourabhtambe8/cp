import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, LogOut, Settings, User } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

interface ProfileMenuPopoverProps {
  onClose: () => void;
  onOpenNotifications: () => void;
}

export const ProfileMenuPopover: React.FC<ProfileMenuPopoverProps> = ({
  onClose,
  onOpenNotifications,
}) => {
  const { partnerName, partnerRole, darkMode, logout } = usePartner();
  const navigate = useNavigate();

  return (
    <div className="w-[240px] rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]">
        <div className="text-[13.5px] font-bold text-[var(--color-text-main)]">{partnerName}</div>
        <div className="text-[11.5px] text-[var(--color-text-muted)]">{partnerRole}</div>
      </div>

      <div className="p-1.5 flex flex-col gap-0.5">
        <button
          type="button"
          onClick={() => {
            onClose();
            navigate('/commerce-partner/view-profile-compart');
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
            navigate('/commerce-partner/currency-allotment');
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

      <div className="p-1.5 border-t border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => {
            onClose();
            logout();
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
