import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Coins,
  CreditCard,
  FileSpreadsheet,
  GitBranch,
  Globe,
  History,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  Link2,
  LinkIcon,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  PlusCircle,
  Recycle,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  User,
  UserPlus,
  Users,
  Wallet,
  Webhook,
  X,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

interface SubNavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  to?: string;
  children?: SubNavItem[];
}

const CP_NAV_ITEMS: NavGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    to: '/commerce-partner/commerce-dashboard',
    icon: <LayoutGrid className="w-[18px] h-[18px]" />,
  },
  {
    id: 'management',
    label: 'Management',
    icon: <Users className="w-[18px] h-[18px]" />,
    children: [
      {
        label: 'Thread Management',
        to: '/commerce-partner/thread',
        icon: <MessageSquare className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Resend-webhook',
        to: '/commerce-partner/resend-webhook',
        icon: <Webhook className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'portal-management',
    label: 'Portal Management',
    icon: <Globe className="w-[18px] h-[18px]" />,
    children: [
      {
        label: 'Add Portal',
        to: '/commerce-partner/portal/add',
        icon: <Link2 className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Manage Portal',
        to: '/commerce-partner/portal/manage',
        icon: <PlusCircle className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'chat',
    label: 'Chat System',
    to: '/commerce-partner/chat',
    icon: <MessageSquare className="w-[18px] h-[18px]" />,
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <PieChart className="w-[18px] h-[18px]" />,
    children: [
      {
        label: 'Funds Report',
        to: '/commerce-partner/reports/fund',
        icon: <CreditCard className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Balance Report',
        to: '/commerce-partner/reports/portal-report',
        icon: <Landmark className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-[18px] h-[18px]" />,
    children: [
      {
        label: 'Profile Overview',
        to: '/commerce-partner/view-profile-compart',
        icon: <User className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Currency Management',
        to: '/commerce-partner/currency-allotment',
        icon: <Coins className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Link Generator',
        to: '/commerce-partner/link-generator',
        icon: <LinkIcon className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Api Documentation',
        to: '/commerce-partner/api-documentation',
        icon: <BookOpen className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Balance Request',
        to: '/commerce-partner/limit-logs',
        icon: <History className="w-[16px] h-[16px]" />,
      },
    ],
  },
];

const CHIEF_NAV_ITEMS: NavGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    to: '/chief/dashboard',
    icon: <LayoutGrid className="w-[18px] h-[18px]" />,
  },
  {
    id: 'manager',
    label: 'Manager',
    icon: <Users className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Add Manager', to: '/chief/manager/add', icon: <UserPlus className="w-[16px] h-[16px]" /> },
      { label: 'Manage Manager', to: '/chief/manager/manage', icon: <Users className="w-[16px] h-[16px]" /> },
    ],
  },
  {
    id: 'head',
    label: 'Head',
    icon: <Building2 className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Add Head', to: '/chief/head/add', icon: <UserPlus className="w-[16px] h-[16px]" /> },
      { label: 'Manage Head', to: '/chief/head/manage', icon: <Building2 className="w-[16px] h-[16px]" /> },
      {
        label: 'Pending Branch Approval',
        to: '/chief/head/pending-auto',
        icon: <CheckCircle2 className="w-[16px] h-[16px]" />,
      },
      {
        label: 'Branch Distribution',
        to: '/chief/head/allocation',
        icon: <GitBranch className="w-[16px] h-[16px]" />,
      },
      { label: 'Add Affiliate', to: '/chief/add-affiliate', icon: <UserPlus className="w-[16px] h-[16px]" /> },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <PieChart className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Balance Report', to: '/chief/reports/balance-report', icon: <Landmark className="w-[16px] h-[16px]" /> },
      {
        label: 'Payin Payout Report',
        to: '/chief/reports/payin-payout-report',
        icon: <FileSpreadsheet className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'chat',
    label: 'Chats',
    to: '/chief/chat',
    icon: <MessageSquare className="w-[18px] h-[18px]" />,
  },
  {
    id: 'setup',
    label: 'Setup',
    icon: <Settings className="w-[18px] h-[18px]" />,
    children: [
      { label: 'View Profile', to: '/chief/sharedUserProfile', icon: <User className="w-[16px] h-[16px]" /> },
      { label: 'Balance Management', to: '/chief/limit', icon: <Wallet className="w-[16px] h-[16px]" /> },
      { label: 'Balance Request', to: '/chief/limit-logs', icon: <History className="w-[16px] h-[16px]" /> },
      {
        label: 'Resolved Notifications',
        to: '/chief/resolved-notification',
        icon: <Bell className="w-[16px] h-[16px]" />,
      },
    ],
  },
];

const HEAD_NAV_ITEMS: NavGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutGrid className="w-[18px] h-[18px]" />,
    children: [
      { label: 'New Dashboard', to: '/head/New-dashboard', icon: <LayoutDashboard className="w-[16px] h-[16px]" /> },
      { label: 'Dashboard', to: '/head/dashboard', icon: <LayoutGrid className="w-[16px] h-[16px]" /> },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory Management',
    icon: <Landmark className="w-[18px] h-[18px]" />,
    children: [
      {
        label: 'Inventory Management',
        to: '/head/inventory-management',
        icon: <Landmark className="w-[16px] h-[16px]" />,
      },
      { label: 'Recycle Management', to: '/head/recycle-management', icon: <Recycle className="w-[16px] h-[16px]" /> },
    ],
  },
  {
    id: 'chat',
    label: 'Chats',
    to: '/head/chat',
    icon: <MessageSquare className="w-[18px] h-[18px]" />,
  },
  {
    id: 'branch',
    label: 'Branch Management',
    icon: <Store className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Add Branch', to: '/head/branch/add', icon: <UserPlus className="w-[16px] h-[16px]" /> },
      { label: 'Manage Branch', to: '/head/branch/manage', icon: <Store className="w-[16px] h-[16px]" /> },
    ],
  },
  {
    id: 'funds',
    label: 'Funds Report',
    icon: <Wallet className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Payin Status', to: '/head/reports/funds/payin/bank', icon: <CreditCard className="w-[16px] h-[16px]" /> },
      {
        label: 'Payout Status',
        to: '/head/reports/funds/payout/payout',
        icon: <ArrowLeftRight className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <PieChart className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Balance Report', to: '/head/reports/balance-report', icon: <Landmark className="w-[16px] h-[16px]" /> },
      {
        label: 'Payin Payout Report',
        to: '/head/reports/payin-payout-report',
        icon: <FileSpreadsheet className="w-[16px] h-[16px]" />,
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-[18px] h-[18px]" />,
    children: [
      { label: 'Profile Overview', to: '/head/sharedUserProfile', icon: <User className="w-[16px] h-[16px]" /> },
      {
        label: 'Currency Management',
        to: '/head/override-currency-management',
        icon: <ShieldCheck className="w-[16px] h-[16px]" />,
      },
      { label: 'Balance Management', to: '/head/limit', icon: <Wallet className="w-[16px] h-[16px]" /> },
      { label: 'Balance Request', to: '/head/limit-logs', icon: <History className="w-[16px] h-[16px]" /> },
      {
        label: 'Resolved Notification',
        to: '/head/resolved-notification',
        icon: <Bell className="w-[16px] h-[16px]" />,
      },
    ],
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeRole, darkMode, toggleDarkMode, sidebarCollapsed, toggleSidebarCollapsed } = usePartner();
  const navItems =
    activeRole === 'chief' ? CHIEF_NAV_ITEMS : activeRole === 'head' ? HEAD_NAV_ITEMS : CP_NAV_ITEMS;
  const location = useLocation();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    dashboard: true,
    management: true,
    manager: false,
    head: false,
    inventory: false,
    branch: false,
    funds: false,
    'portal-management': false,
    reports: false,
    settings: false,
    setup: false,
  });

  // Auto-expand the group containing the active route
  useEffect(() => {
    for (const item of navItems) {
      if (item.children?.some((c) => location.pathname.startsWith(c.to))) {
        setExpandedGroups((prev) => ({ ...prev, [item.id]: true }));
      }
    }
  }, [location.pathname, navItems]);

  const toggleGroup = (id: string) => {
    if (sidebarCollapsed) {
      toggleSidebarCollapsed();
      setExpandedGroups((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const navContent = (
    <aside
      aria-label="Main navigation"
      className={`flex flex-col h-full bg-[var(--color-bg-card)] border-r border-[var(--color-border)] transition-all duration-200 select-none ${
        sidebarCollapsed ? 'w-[68px]' : 'w-[224px]'
      }`}
    >
      {/* Top Menu header matching reference */}
      <div className="flex items-center justify-between shrink-0 h-[48px] px-[14px] border-b border-[var(--color-border)]">
        {!sidebarCollapsed && (
          <span className="text-[11px] font-bold tracking-[0.8px] uppercase text-[var(--color-text-subtle)]">
            Menu
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            if (mobileOpen) onCloseMobile();
            else toggleSidebarCollapsed();
          }}
          aria-label="Collapse sidebar"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex items-center justify-center w-[28px] h-[28px] text-[var(--color-text-subtle)] bg-transparent border border-[var(--color-border)] rounded-[7px] hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)] transition-colors ml-auto"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex flex-col flex-1 min-h-0 pt-2 pb-3 px-2.5 overflow-y-auto">
        <ul className="flex flex-col gap-[5px] m-0 p-0 list-none">
          {navItems.map((item) => {
            if (item.to) {
              return (
                <li key={item.id} className="min-w-0">
                  <NavLink
                    to={item.to}
                    onClick={onCloseMobile}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center w-full min-h-[42px] rounded-[10px] border transition-colors ${
                        sidebarCollapsed ? 'justify-center px-0' : 'gap-[9px] px-[10px]'
                      } ${
                        isActive
                          ? 'text-[#0d9488] bg-[var(--color-primary-soft)] border-[var(--color-primary-border)] font-bold'
                          : 'text-[var(--color-text-body)] border-transparent hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)] font-medium'
                      }`
                    }
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {!sidebarCollapsed && (
                      <span className="flex-1 min-w-0 text-[12.5px] truncate">{item.label}</span>
                    )}
                  </NavLink>
                </li>
              );
            }

            const isGroupActive = item.children?.some((c) => location.pathname.startsWith(c.to));
            const isExpanded = !!expandedGroups[item.id] && !sidebarCollapsed;

            return (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleGroup(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`flex items-center w-full min-h-[42px] rounded-[10px] border transition-colors ${
                    sidebarCollapsed ? 'justify-center px-0' : 'gap-[9px] px-[10px]'
                  } ${
                    isGroupActive
                      ? 'text-[#1d4ed8] dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900 font-semibold'
                      : 'text-[var(--color-text-body)] border-transparent hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)] font-medium'
                  }`}
                >
                  <span className={`shrink-0 ${isGroupActive ? 'text-[#1d4ed8] dark:text-indigo-300' : 'text-[var(--color-text-subtle)]'}`}>
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 min-w-0 text-left text-[12.5px] whitespace-nowrap">
                        {item.label}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[var(--color-text-subtle)] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </>
                  )}
                </button>

                {isExpanded && item.children && (
                  <div className="mt-0.5 flex flex-col gap-0.5">
                    {item.children.map((sub) => (
                      <NavLink
                        key={sub.to}
                        to={sub.to}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          `flex items-center gap-[8px] min-h-[36px] ml-[14px] px-[9px] rounded-[8px] border text-[11.5px] transition-colors ${
                            isActive
                              ? 'text-[#0d9488] bg-[var(--color-primary-soft)] border-[var(--color-primary-border)] font-semibold'
                              : 'text-[var(--color-text-subtle)] border-transparent hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)] font-medium'
                          }`
                        }
                      >
                        <span className="shrink-0">{sub.icon}</span>
                        <span className="truncate">{sub.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Footer Controls */}
      <div className="shrink-0 border-t border-[var(--color-border)] p-3 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
          className={`flex items-center h-9 rounded-lg text-[12.5px] font-medium text-[var(--color-text-body)] hover:bg-[var(--color-hover)] transition-colors ${
            sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
        >
          {darkMode ? <Sun className="w-[17px] h-[17px] text-amber-400" /> : <Moon className="w-[17px] h-[17px]" />}
          {!sidebarCollapsed && <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`hidden lg:flex items-center h-9 rounded-lg text-[12.5px] font-medium text-[var(--color-text-body)] hover:bg-[var(--color-hover)] transition-colors ${
            sidebarCollapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-[17px] h-[17px]" />
          ) : (
            <PanelLeftClose className="w-[17px] h-[17px]" />
          )}
          {!sidebarCollapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop rail/sidebar */}
      <div className="hidden lg:block shrink-0 h-[calc(100vh-72px)] sticky top-[72px]">{navContent}</div>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/45"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
