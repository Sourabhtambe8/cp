import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LogOut, AlertCircle } from 'lucide-react';
import { TopHeader } from './TopHeader';
import { Sidebar } from './Sidebar';
import { NotificationDrawer } from './NotificationDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { PendingThreadsWidget } from './PendingThreadsWidget';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { usePartner } from '../../services/partnerStore';
import { formatCurrency } from '../../utils/formatters';

export const AppShell: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const { activeRole, metrics, headPayinOnline, logout, scheduleHeadLogout } = usePartner();

  const logoutBlocked = activeRole === 'head' && headPayinOnline;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-page)] text-[var(--color-text-main)] overflow-x-hidden">
      <TopHeader
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNotifications={() => setNotifOpen(true)}
        onRequestLogout={() => setLogoutConfirmOpen(true)}
      />

      {/* Mobile metric strip so tablet/mobile users also see live balances */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto px-3 py-2 bg-[var(--color-bg-card)] border-b border-[var(--color-border)]">
        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold whitespace-nowrap">
          Payin {formatCurrency(metrics.payin, 'INR')}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold whitespace-nowrap">
          Payout {formatCurrency(metrics.payout, 'INR')}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-bold whitespace-nowrap">
          {activeRole === 'commerce-partner' ? 'Royalty' : 'Reward'} {formatCurrency(metrics.royalty, 'INR')}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-bold whitespace-nowrap">
          Balance {formatCurrency(metrics.balance, 'INR')}
        </span>
      </div>

      <div className="flex flex-1 min-w-0">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <main className="flex-1 min-w-0 p-4 pb-24 lg:p-6 lg:pb-24">
          <Outlet />
        </main>
      </div>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <PendingThreadsWidget />

      {/* Exact Logout Confirmation Dialog matching step_206_shot_1_head_profile_logout_dialog.png */}
      <Modal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title="Are you sure you want to logout?"
        subtitle="Your work session will be clocked out and you will be signed out."
      >
        <div className="flex flex-col gap-4">
          {logoutBlocked && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[12.5px] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>A payin is pending. Logout is not allowed right now.</strong> Turn <strong>Payin OFF</strong> from the header toggle first.
              </span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={() => setLogoutConfirmOpen(false)}>
              Cancel
            </Button>
            {activeRole === 'head' && !logoutBlocked && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  scheduleHeadLogout();
                }}
              >
                Schedule 5m Logout
              </Button>
            )}
            <Button
              type="button"
              variant="danger"
              disabled={logoutBlocked}
              icon={<LogOut className="w-4 h-4" />}
              onClick={() => {
                setLogoutConfirmOpen(false);
                logout();
              }}
            >
              Yes, Logout
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
