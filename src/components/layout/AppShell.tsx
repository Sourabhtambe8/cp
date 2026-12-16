import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopHeader } from './TopHeader';
import { Sidebar } from './Sidebar';
import { NotificationDrawer } from './NotificationDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { PendingThreadsWidget } from './PendingThreadsWidget';
import { usePartner } from '../../services/partnerStore';
import { formatCurrency } from '../../utils/formatters';

export const AppShell: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { activeRole, metrics } = usePartner();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-page)] text-[var(--color-text-main)] overflow-x-hidden">
      <TopHeader
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNotifications={() => setNotifOpen(true)}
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
    </div>
  );
};
