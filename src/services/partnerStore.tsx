import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AffiliateEntity,
  BalanceLedgerEntry,
  BalanceRequestLog,
  BranchEntity,
  ChiefHeadEntity,
  ChiefManagerEntity,
  CurrencyAllotment,
  CurrencyCode,
  DeductRequestRecord,
  EntityLimitLog,
  GeneratedLink,
  HeadInventorySource,
  InventoryRecord,
  MetricSummary,
  NotificationItem,
  PartnerUserSummary,
  PaymentMode,
  PendingBranchRequest,
  Portal,
  PortalAccount,
  PortalPayoutConfig,
  PortalRole,
  ResolvedPercentageNotification,
  ReviewStatus,
  SupportThread,
  Transaction,
  TransactionType,
  UserType,
  WebhookLog,
} from '../types';
import {
  INITIAL_AFFILIATES,
  INITIAL_BRANCHES,
  INITIAL_CHIEF_HEADS,
  INITIAL_CHIEF_MANAGERS,
  INITIAL_DEDUCT_REQUESTS,
  INITIAL_ENTITY_LIMIT_LOGS,
  INITIAL_HEAD_INVENTORY,
  INITIAL_PENDING_BRANCH_REQUESTS,
  INITIAL_RESOLVED_NOTIFICATIONS,
  PORTAL_ACCOUNTS,
} from '../mockData/multiPortal';
import {
  INITIAL_BALANCE_REQUESTS,
  INITIAL_CURRENCIES,
  INITIAL_INVENTORY,
  INITIAL_LEDGER,
  INITIAL_LINKS,
  INITIAL_METRICS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PORTALS,
  INITIAL_THREADS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  INITIAL_WEBHOOKS,
} from '../data/mockData';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  portalId: string;
  userId: string;
  userType: UserType;
  amount: number;
  currency: CurrencyCode;
  paymentMode: PaymentMode;
  utr: string;
  category: 'Auto' | 'Manual';
  beneficiaryAccount?: string;
  cryptoNetwork?: string;
  cryptoAddress?: string;
  remarks?: string;
  initialStatus?: ReviewStatus;
}

interface PartnerContextValue {
  isAuthenticated: boolean;
  activeRole: PortalRole;
  activeAccount: PortalAccount;
  partnerEmail: string;
  partnerName: string;
  partnerRole: string;
  darkMode: boolean;
  sidebarCollapsed: boolean;
  activeTimezone: string;
  timeFormat: '12H' | '24H';
  workSeconds: number;
  metrics: MetricSummary;
  portals: Portal[];
  users: PartnerUserSummary[];
  transactions: Transaction[];
  webhooks: WebhookLog[];
  threads: SupportThread[];
  notifications: NotificationItem[];
  ledger: BalanceLedgerEntry[];
  inventory: InventoryRecord[];
  links: GeneratedLink[];
  currencies: CurrencyAllotment[];
  balanceRequests: BalanceRequestLog[];
  toasts: ToastMessage[];
  chiefManagers: ChiefManagerEntity[];
  chiefHeads: ChiefHeadEntity[];
  pendingBranchRequests: PendingBranchRequest[];
  affiliates: AffiliateEntity[];
  resolvedNotifications: ResolvedPercentageNotification[];
  branches: BranchEntity[];
  entityLimitLogs: EntityLimitLog[];
  headInventory: HeadInventorySource[];
  deductRequests: DeductRequestRecord[];
  headPayinOnline: boolean;
  headCooldownSec: number;
  headScheduledLogoutSec: number;
  login: (email: string, password?: string) => { ok: boolean; route: string; error?: string };
  switchAccount: (email: string) => string;
  logout: () => void;
  toggleHeadPayin: () => void;
  scheduleHeadLogout: () => void;
  addChiefManager: (input: Omit<ChiefManagerEntity, 'id' | 'availableLimit' | 'exposure' | 'netBalance' | 'createdAt'>) => ChiefManagerEntity;
  updateChiefManager: (id: string, patch: Partial<ChiefManagerEntity>) => void;
  toggleChiefManagerStatus: (id: string) => void;
  addChiefHead: (input: Omit<ChiefHeadEntity, 'id' | 'availableLimit' | 'exposure' | 'netBalance' | 'createdAt' | 'promoCode'>) => ChiefHeadEntity;
  updateChiefHead: (id: string, patch: Partial<ChiefHeadEntity>) => void;
  toggleChiefHeadStatus: (id: string) => void;
  toggleChiefHeadPromo: (id: string) => void;
  generateHeadPromoCode: (id: string) => string;
  resolvePendingBranch: (id: string, decision: 'Approved' | 'Rejected') => void;
  addAffiliate: (input: Omit<AffiliateEntity, 'id' | 'headName' | 'status' | 'createdAt'>) => AffiliateEntity;
  allocateEntityLimit: (targetType: 'Manager' | 'Head' | 'Branch', id: string, action: 'Credit' | 'Debit' | 'Cash Amount', amount: number, remarks?: string) => void;
  addBranch: (input: Omit<BranchEntity, 'id' | 'availableLimit' | 'createdAt'>) => BranchEntity;
  toggleBranchStatus: (id: string) => void;
  addHeadInventory: (input: Omit<HeadInventorySource, 'id' | 'inventoryCode' | 'assignedTo' | 'availableLimit' | 'availableQty' | 'liveStatus' | 'status' | 'createdAt'>) => HeadInventorySource;
  updateHeadInventory: (id: string, patch: Partial<HeadInventorySource>) => void;
  toggleHeadInventoryLive: (id: string) => void;
  softDeleteHeadInventory: (id: string) => void;
  restoreHeadInventory: (id: string) => void;
  createDeductRequest: (input: { requestType: DeductRequestRecord['requestType']; amount: number; remarks: string }) => DeductRequestRecord;
  respondDeductRequest: (id: string, status: 'Accepted' | 'Rejected') => void;
  toggleDarkMode: () => void;
  toggleSidebarCollapsed: () => void;
  setActiveTimezone: (tz: string) => void;
  setTimeFormat: (fmt: '12H' | '24H') => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  refreshNotifications: () => void;
  createTransaction: (input: CreateTransactionInput) => Transaction;
  updateTransactionStatus: (txId: string, status: ReviewStatus, notes?: string) => void;
  assignTransactionUserLabel: (txId: string, label: 'VIP' | 'Repeated' | 'High Risk' | 'Verified') => void;
  assignTransactionUserId: (txId: string, userId: string) => void;
  togglePayoutProcess: (txId: string, mode: 'process' | 'send-for-payout') => void;
  updateTransactionAmount: (txId: string, amount: number) => void;
  uploadTransactionSnapshot: (txId: string, fileName: string) => void;
  resendWebhook: (txId: string) => void;
  createPortal: (
    portal: Omit<
      Portal,
      | 'id'
      | 'totalVolume'
      | 'transactionCount'
      | 'createdAt'
      | 'verified'
      | 'status'
      | 'currentLimit'
      | 'usedLimit'
      | 'apiKey'
      | 'payoutConfig'
    >
  ) => Portal;
  togglePortalStatus: (portalId: string) => void;
  updatePortal: (portalId: string, patch: Partial<Portal>) => void;
  rotatePortalKey: (portalId: string) => string;
  allocatePortalLimit: (portalId: string, newLimit: number) => void;
  updatePortalPayoutConfig: (portalId: string, config: PortalPayoutConfig) => void;
  generateLink: (input: Omit<GeneratedLink, 'id' | 'linkCode' | 'url' | 'status' | 'createdAt' | 'expiresAt'>) => GeneratedLink;
  revokeLink: (linkId: string) => void;
  sendThreadMessage: (threadId: string, text: string, attachmentName?: string) => void;
  updateThreadStatus: (threadId: string, status: 'Pending' | 'Resolved' | 'Rejected', resolvedMessage?: string) => void;
  toggleThreadMode: (threadId: string) => void;
  toggleCurrencyEnabled: (currencyId: string) => void;
  updateCurrencyLimits: (currencyId: string, minAmount: number, maxAmount: number, dailyCap: number) => void;
  createBalanceRequest: (input: Omit<BalanceRequestLog, 'id' | 'requestId' | 'status' | 'requestedAt'>) => BalanceRequestLog;
  resetDemoData: () => void;
}

const PartnerContext = createContext<PartnerContextValue | null>(null);

const STORAGE_KEY = 'lazerpay_cp_state_v1';

export const PartnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('lazerpay_cp_auth');
    return saved === null ? true : saved === 'true';
  });

  const [activeEmail, setActiveEmail] = useState<string>(() => {
    return localStorage.getItem('lazerpay_cp_email') || 'cp@demo.com';
  });

  const activeAccount = useMemo<PortalAccount>(() => {
    const matched = PORTAL_ACCOUNTS.find((a) => a.email.toLowerCase() === activeEmail.toLowerCase());
    return matched || PORTAL_ACCOUNTS[0];
  }, [activeEmail]);

  const activeRole: PortalRole = activeAccount.role;

  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem('lazerpay_cp_dark') === 'true');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [activeTimezone, setActiveTimezone] = useState<string>('System');
  const [timeFormat, setTimeFormat] = useState<'12H' | '24H'>('24H');
  const [workSeconds, setWorkSeconds] = useState<number>(19 * 3600 + 55 * 60 + 26);

  const [metrics, setMetrics] = useState<MetricSummary>(INITIAL_METRICS);
  const [portals, setPortals] = useState<Portal[]>(INITIAL_PORTALS);
  const [users] = useState<PartnerUserSummary[]>(INITIAL_USERS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [webhooks, setWebhooks] = useState<WebhookLog[]>(INITIAL_WEBHOOKS);
  const [threads, setThreads] = useState<SupportThread[]>(INITIAL_THREADS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [ledger, setLedger] = useState<BalanceLedgerEntry[]>(INITIAL_LEDGER);
  const [inventory] = useState<InventoryRecord[]>(INITIAL_INVENTORY);
  const [links, setLinks] = useState<GeneratedLink[]>(INITIAL_LINKS);
  const [currencies, setCurrencies] = useState<CurrencyAllotment[]>(INITIAL_CURRENCIES);
  const [balanceRequests, setBalanceRequests] = useState<BalanceRequestLog[]>(INITIAL_BALANCE_REQUESTS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Multi-portal Chief & Head states
  const [chiefManagers, setChiefManagers] = useState<ChiefManagerEntity[]>(INITIAL_CHIEF_MANAGERS);
  const [chiefHeads, setChiefHeads] = useState<ChiefHeadEntity[]>(INITIAL_CHIEF_HEADS);
  const [pendingBranchRequests, setPendingBranchRequests] = useState<PendingBranchRequest[]>(
    INITIAL_PENDING_BRANCH_REQUESTS
  );
  const [affiliates, setAffiliates] = useState<AffiliateEntity[]>(INITIAL_AFFILIATES);
  const [resolvedNotifications] = useState<ResolvedPercentageNotification[]>(INITIAL_RESOLVED_NOTIFICATIONS);
  const [branches, setBranches] = useState<BranchEntity[]>(INITIAL_BRANCHES);
  const [entityLimitLogs, setEntityLimitLogs] = useState<EntityLimitLog[]>(INITIAL_ENTITY_LIMIT_LOGS);
  const [headInventory, setHeadInventory] = useState<HeadInventorySource[]>(INITIAL_HEAD_INVENTORY);
  const [deductRequests, setDeductRequests] = useState<DeductRequestRecord[]>(INITIAL_DEDUCT_REQUESTS);

  const [headPayinOnline, setHeadPayinOnline] = useState<boolean>(false);
  const [headCooldownSec, setHeadCooldownSec] = useState<number>(0);
  const [headScheduledLogoutSec, setHeadScheduledLogoutSec] = useState<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('lazerpay_cp_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWorkSeconds((prev) => prev + 1);
      setHeadCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
      setTransactions((prev) => {
        const hasTicking = prev.some(
          (t) =>
            (t.payoutProcessState === 'processing' && (t.payoutTimerSeconds ?? 0) > 0) ||
            (t.paidByBranch && (t.branchCountdownSec ?? 0) > 0 && t.reviewStatus === 'Action Required')
        );
        if (!hasTicking) return prev;
        return prev.map((t) => {
          let next = t;
          if (t.payoutProcessState === 'processing' && (t.payoutTimerSeconds ?? 0) > 0) {
            const left = (t.payoutTimerSeconds ?? 1) - 1;
            next = {
              ...next,
              payoutTimerSeconds: left,
              payoutProcessState: left === 0 ? 'sent' : 'processing',
            };
          }
          if (t.paidByBranch && (t.branchCountdownSec ?? 0) > 0 && t.reviewStatus === 'Action Required') {
            next = {
              ...next,
              branchCountdownSec: Math.max(0, (t.branchCountdownSec ?? 1) - 1),
            };
          }
          return next;
        });
      });
      setHeadScheduledLogoutSec((prev) => {
        if (prev === 1) {
          localStorage.setItem('lazerpay_cp_auth', 'false');
          setIsAuthenticated(false);
        }
        return prev > 0 ? prev - 1 : 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback(
    (email: string, password?: string): { ok: boolean; route: string; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (normalized === 'hd2test@gmail.com' || normalized === 'mgr@demo.com') {
        const msg = 'Incorrect email or password';
        pushToast({ type: 'error', title: 'Error · Invalid credentials', description: msg });
        return { ok: false, route: '/login', error: msg };
      }

      const found = PORTAL_ACCOUNTS.find((a) => a.email.toLowerCase() === normalized);
      if (found) {
        if (password !== undefined && password !== found.password) {
          const msg = 'Incorrect email or password';
          pushToast({ type: 'error', title: 'Error · Invalid credentials', description: msg });
          return { ok: false, route: '/login', error: msg };
        }
        localStorage.setItem('lazerpay_cp_auth', 'true');
        localStorage.setItem('lazerpay_cp_email', found.email);
        setActiveEmail(found.email);
        setIsAuthenticated(true);
        pushToast({
          type: 'success',
          title: 'Login Successful',
          description: `Welcome back, ${found.name} (${found.roleLabel})`,
        });
        return { ok: true, route: found.dashboardRoute };
      }

      // Fallback for arbitrary CP test email
      const fallbackEmail = email.trim() || 'cp@demo.com';
      localStorage.setItem('lazerpay_cp_auth', 'true');
      localStorage.setItem('lazerpay_cp_email', fallbackEmail);
      setActiveEmail(fallbackEmail);
      setIsAuthenticated(true);
      pushToast({ type: 'success', title: 'Login Successful', description: 'Welcome back, Demo CP!' });
      return { ok: true, route: '/commerce-partner/commerce-dashboard' };
    },
    [pushToast]
  );

  const switchAccount = useCallback(
    (email: string): string => {
      const found = PORTAL_ACCOUNTS.find((a) => a.email.toLowerCase() === email.toLowerCase()) || PORTAL_ACCOUNTS[0];
      localStorage.setItem('lazerpay_cp_auth', 'true');
      localStorage.setItem('lazerpay_cp_email', found.email);
      setActiveEmail(found.email);
      setIsAuthenticated(true);
      pushToast({
        type: 'info',
        title: `Switched to ${found.roleLabel}`,
        description: `${found.name} (${found.email})`,
      });
      return found.dashboardRoute;
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    localStorage.setItem('lazerpay_cp_auth', 'false');
    setHeadScheduledLogoutSec(0);
    setIsAuthenticated(false);
    pushToast({ type: 'info', title: 'Session Ended', description: 'Your work session has been clocked out and signed out.' });
  }, [pushToast]);

  const toggleHeadPayin = useCallback(() => {
    setHeadPayinOnline((prev) => {
      const next = !prev;
      if (!next) {
        setHeadCooldownSec(297);
        pushToast({ type: 'info', title: 'Payin turned OFF', description: '5-minute cooldown initiated; logout unlocked.' });
      } else {
        setHeadCooldownSec(0);
        pushToast({ type: 'success', title: 'Payin turned ON', description: 'Your inventory pools are now accepting live traffic.' });
      }
      return next;
    });
  }, [pushToast]);

  const scheduleHeadLogout = useCallback(() => {
    if (headPayinOnline) {
      pushToast({
        type: 'warning',
        title: 'Logout Blocked',
        description: 'Turn Payin OFF first before clocking out.',
      });
      return;
    }
    setHeadScheduledLogoutSec(300);
    pushToast({
      type: 'info',
      title: 'Scheduled Logout Started',
      description: 'Session will automatically clock out in 00:05:00.',
    });
  }, [headPayinOnline, pushToast]);

  const addChiefManager = useCallback(
    (input: Omit<ChiefManagerEntity, 'id' | 'availableLimit' | 'exposure' | 'netBalance' | 'createdAt'>) => {
      const created: ChiefManagerEntity = {
        ...input,
        id: `mgr-${Date.now()}`,
        availableLimit: 0,
        exposure: 0,
        netBalance: 0,
        createdAt: new Date().toISOString(),
      };
      setChiefManagers((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Manager Created', description: `${created.name} (${created.email})` });
      return created;
    },
    [pushToast]
  );

  const updateChiefManager = useCallback(
    (id: string, patch: Partial<ChiefManagerEntity>) => {
      setChiefManagers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
      pushToast({ type: 'success', title: 'Manager Compart Updated' });
    },
    [pushToast]
  );

  const toggleChiefManagerStatus = useCallback(
    (id: string) => {
      setChiefManagers((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m))
      );
      pushToast({ type: 'info', title: 'Manager Status Updated' });
    },
    [pushToast]
  );

  const addChiefHead = useCallback(
    (input: Omit<ChiefHeadEntity, 'id' | 'availableLimit' | 'exposure' | 'netBalance' | 'createdAt' | 'promoCode'>) => {
      const created: ChiefHeadEntity = {
        ...input,
        id: `head-${Date.now()}`,
        availableLimit: 0,
        exposure: 0,
        netBalance: 0,
        promoCode: input.promoStatus ? `LP${Math.floor(1000 + Math.random() * 8999)}` : undefined,
        createdAt: new Date().toISOString(),
      };
      setChiefHeads((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Head Account Created', description: `${created.name} (${created.flowType})` });
      return created;
    },
    [pushToast]
  );

  const updateChiefHead = useCallback(
    (id: string, patch: Partial<ChiefHeadEntity>) => {
      setChiefHeads((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
      pushToast({ type: 'success', title: 'Head Compart Updated' });
    },
    [pushToast]
  );

  const toggleChiefHeadStatus = useCallback(
    (id: string) => {
      setChiefHeads((prev) =>
        prev.map((h) => (h.id === id ? { ...h, status: h.status === 'Active' ? 'Inactive' : 'Active' } : h))
      );
      pushToast({ type: 'info', title: 'Head Status Updated' });
    },
    [pushToast]
  );

  const toggleChiefHeadPromo = useCallback(
    (id: string) => {
      setChiefHeads((prev) => prev.map((h) => (h.id === id ? { ...h, promoStatus: !h.promoStatus } : h)));
      pushToast({ type: 'info', title: 'Promo Status Updated' });
    },
    [pushToast]
  );

  const generateHeadPromoCode = useCallback(
    (id: string) => {
      const code = `HD${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      setChiefHeads((prev) => prev.map((h) => (h.id === id ? { ...h, promoCode: code, promoStatus: true } : h)));
      pushToast({ type: 'success', title: 'Promo Code Generated', description: code });
      return code;
    },
    [pushToast]
  );

  const resolvePendingBranch = useCallback(
    (id: string, decision: 'Approved' | 'Rejected') => {
      setPendingBranchRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: decision } : r)));
      pushToast({
        type: decision === 'Approved' ? 'success' : 'warning',
        title: `Branch Request ${decision}`,
      });
    },
    [pushToast]
  );

  const addAffiliate = useCallback(
    (input: Omit<AffiliateEntity, 'id' | 'headName' | 'status' | 'createdAt'>) => {
      const hd = chiefHeads.find((h) => h.id === input.headId);
      const created: AffiliateEntity = {
        ...input,
        id: `aff-${Date.now()}`,
        headName: hd?.name || 'Demo Head',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      setAffiliates((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Affiliate Added', description: `${created.name} under ${created.headName}` });
      return created;
    },
    [chiefHeads, pushToast]
  );

  const allocateEntityLimit = useCallback(
    (targetType: 'Manager' | 'Head' | 'Branch', id: string, action: 'Credit' | 'Debit' | 'Cash Amount', amount: number, remarks?: string) => {
      const delta = action === 'Debit' ? -amount : amount;
      if (targetType === 'Manager') {
        setChiefManagers((prev) =>
          prev.map((m) =>
            m.id === id
              ? { ...m, availableLimit: m.availableLimit + delta, netBalance: m.netBalance + delta }
              : m
          )
        );
      } else if (targetType === 'Head') {
        setChiefHeads((prev) =>
          prev.map((h) =>
            h.id === id
              ? { ...h, availableLimit: h.availableLimit + delta, netBalance: h.netBalance + delta }
              : h
          )
        );
      } else {
        setBranches((prev) =>
          prev.map((b) => (b.id === id ? { ...b, availableLimit: b.availableLimit + delta } : b))
        );
      }
      setEntityLimitLogs((prev) => [
        {
          id: `ell-${Date.now()}`,
          dateTime: new Date().toISOString(),
          beforeBalance: activeAccount.availableLimit,
          transactionDelta: delta,
          rewardDelta: 0,
          totalBalance: activeAccount.availableLimit + delta,
          limits: activeAccount.totalLimit,
          remarks: `${action} (${targetType}) · ${remarks || 'Limit adjustment'}`,
        },
        ...prev,
      ]);
      pushToast({
        type: 'success',
        title: `${action} Processed`,
        description: `₹${amount.toLocaleString('en-IN')} applied to ${targetType}.`,
      });
    },
    [activeAccount.availableLimit, activeAccount.totalLimit, pushToast]
  );

  const addBranch = useCallback(
    (input: Omit<BranchEntity, 'id' | 'availableLimit' | 'createdAt'>) => {
      const created: BranchEntity = {
        ...input,
        id: `br-${Date.now()}`,
        availableLimit: 0,
        createdAt: new Date().toISOString(),
      };
      setBranches((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Branch Created', description: created.fullName });
      return created;
    },
    [pushToast]
  );

  const toggleBranchStatus = useCallback(
    (id: string) => {
      setBranches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: b.status === 'Active' ? 'Inactive' : 'Active' } : b))
      );
      pushToast({ type: 'info', title: 'Branch Status Updated' });
    },
    [pushToast]
  );

  const addHeadInventory = useCallback(
    (input: Omit<HeadInventorySource, 'id' | 'inventoryCode' | 'assignedTo' | 'availableLimit' | 'availableQty' | 'liveStatus' | 'status' | 'createdAt'>) => {
      const created: HeadInventorySource = {
        ...input,
        id: `hinv-${Date.now()}`,
        inventoryCode: `${input.categoryFlow}-${input.mode.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
        assignedTo: input.categoryFlow === 'P2A' ? 'HEAD (Current) (You)' : 'Unassigned',
        availableLimit: input.maxLimit,
        availableQty: input.capacityQty,
        liveStatus: true,
        status: 'Active',
        createdAt: new Date().toISOString(),
      };
      setHeadInventory((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Inventory Source Added', description: created.accountOrVpa });
      return created;
    },
    [pushToast]
  );

  const updateHeadInventory = useCallback(
    (id: string, patch: Partial<HeadInventorySource>) => {
      setHeadInventory((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
      pushToast({ type: 'success', title: 'Inventory Updated' });
    },
    [pushToast]
  );

  const toggleHeadInventoryLive = useCallback(
    (id: string) => {
      setHeadInventory((prev) => prev.map((item) => (item.id === id ? { ...item, liveStatus: !item.liveStatus } : item)));
      pushToast({ type: 'info', title: 'Inventory Live State Updated' });
    },
    [pushToast]
  );

  const softDeleteHeadInventory = useCallback(
    (id: string) => {
      setHeadInventory((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'Deleted', liveStatus: false } : item))
      );
      pushToast({ type: 'warning', title: 'Moved to Recycle Management' });
    },
    [pushToast]
  );

  const restoreHeadInventory = useCallback(
    (id: string) => {
      setHeadInventory((prev) => prev.map((item) => (item.id === id ? { ...item, status: 'Active' } : item)));
      pushToast({ type: 'success', title: 'Inventory Restored' });
    },
    [pushToast]
  );

  const createDeductRequest = useCallback(
    (input: { requestType: DeductRequestRecord['requestType']; amount: number; remarks: string }) => {
      const created: DeductRequestRecord = {
        id: `dr-${Date.now()}`,
        requestId: `DRQ-${Math.floor(4200 + Math.random() * 5000)}`,
        requestType: input.requestType,
        direction: 'Sent',
        entityName: activeAccount.role === 'head' ? 'Demo CC' : 'Demo Head',
        entityRole: activeAccount.role === 'head' ? 'Chief' : 'Head',
        amount: input.amount,
        currency: 'INR',
        status: 'Pending',
        remarks: input.remarks || 'Settlement deduct request',
        createdAt: new Date().toISOString(),
      };
      setDeductRequests((prev) => [created, ...prev]);
      pushToast({ type: 'success', title: 'Deduct Request Created', description: created.requestId });
      return created;
    },
    [activeAccount.role, pushToast]
  );

  const respondDeductRequest = useCallback(
    (id: string, status: 'Accepted' | 'Rejected') => {
      setDeductRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      pushToast({ type: status === 'Accepted' ? 'success' : 'warning', title: `Request ${status}` });
    },
    [pushToast]
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((d) => !d);
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((c) => !c);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    pushToast({ type: 'success', title: 'All caught up', description: 'All notifications marked as read.' });
  }, [pushToast]);

  const refreshNotifications = useCallback(() => {
    pushToast({ type: 'info', title: 'Notifications synced', description: 'Live feed refreshed.' });
  }, [pushToast]);

  const createTransaction = useCallback(
    (input: CreateTransactionInput): Transaction => {
      const portal = portals.find((p) => p.id === input.portalId) ?? portals[0];
      const rate = input.currency === 'USDT' ? 84.5 : input.currency === 'AED' ? 23 : 1;
      const converted = Math.round(input.amount * rate * 100) / 100;
      const now = new Date().toISOString();
      const seq = Math.floor(10000 + Math.random() * 89999);
      const displayId = input.type === 'PAYIN' ? `LP-IN-${seq}` : `LP-OUT-${seq}`;
      const status: ReviewStatus = input.initialStatus ?? 'Pending';

      const tx: Transaction = {
        id: `tx-${Date.now()}`,
        displayId,
        type: input.type,
        portalId: portal.id,
        portalName: portal.name,
        portalDomain: portal.domain,
        userId: input.userId,
        userType: input.userType,
        repeatedUser: input.userType === 'Existing User',
        amount: input.amount,
        currency: input.currency,
        convertedAmount: converted,
        conversionRate: rate,
        paymentMode: input.paymentMode,
        utr: input.utr,
        category: input.category,
        transactionStatus: status === 'Approved' ? 'Success' : status === 'Rejected' ? 'Failed' : 'Pending',
        reviewStatus: status,
        webhookStatus: status === 'Approved' ? 'Delivered' : 'Pending',
        userStatus: input.userType === 'Existing User' ? 'Verified' : 'Active',
        inventoryDetails:
          input.paymentMode === 'UPI'
            ? 'HDFC Merchant UPI • ****4410'
            : input.paymentMode.startsWith('Crypto')
            ? `Treasury Vault • ${input.cryptoNetwork ?? 'TRC20'}`
            : 'ICICI Nodal Pool • ****9082',
        beneficiaryAccount: input.beneficiaryAccount,
        cryptoNetwork: input.cryptoNetwork,
        cryptoAddress: input.cryptoAddress,
        remarks: input.remarks || `${input.category} ${input.type} created via Self Kiosk`,
        createdAt: now,
        updatedAt: now,
      };

      setTransactions((prev) => [tx, ...prev]);

      if (status === 'Approved') {
        setMetrics((m) => ({
          ...m,
          payin: input.type === 'PAYIN' ? m.payin + converted : m.payin,
          payout: input.type === 'PAYOUT' ? m.payout + converted : m.payout,
          balance: input.type === 'PAYIN' ? m.balance + converted : Math.max(0, m.balance - converted),
        }));
      }

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          category: input.paymentMode === 'UPI' ? 'UPI' : input.paymentMode.startsWith('Crypto') ? 'Crypto' : input.type === 'PAYOUT' ? 'Payout' : 'Bank',
          kind: status === 'Approved' ? 'approved' : 'hold',
          title: `${input.type === 'PAYIN' ? 'Payin' : 'Payout'} ${status.toLowerCase()}`,
          message: `${displayId} (${input.currency} ${input.amount}) via ${input.paymentMode}`,
          timestampLabel: 'Just now',
          fullTimestamp: new Date().toLocaleString(),
          unread: true,
          targetRoute: '/commerce-partner/commerce-dashboard',
        },
        ...prev,
      ]);

      return tx;
    },
    [portals]
  );

  const updateTransactionStatus = useCallback(
    (txId: string, status: ReviewStatus, notes?: string) => {
      const target = transactions.find((t) => t.id === txId);
      if (!target) return;

      const wasApproved = target.reviewStatus === 'Approved';
      const nowApproved = status === 'Approved';

      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId
            ? {
                ...t,
                transactionStatus:
                  status === 'Approved' ? 'Success' : status === 'Rejected' ? 'Failed' : t.transactionStatus,
                reviewStatus: status,
                webhookStatus: nowApproved ? 'Delivered' : t.webhookStatus,
                remarks: notes ? notes : t.remarks,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );

      if (!wasApproved && nowApproved) {
        setMetrics((m) => ({
          ...m,
          payin: target.type === 'PAYIN' ? m.payin + target.convertedAmount : m.payin,
          payout: target.type === 'PAYOUT' ? m.payout + target.convertedAmount : m.payout,
          balance:
            target.type === 'PAYIN'
              ? m.balance + target.convertedAmount
              : Math.max(0, m.balance - target.convertedAmount),
        }));

        setLedger((prev) => {
          const prevClosing = prev[0]?.closing ?? metrics.balance;
          const isCredit = target.type === 'PAYIN';
          const nextClosing = isCredit ? prevClosing + target.convertedAmount : Math.max(0, prevClosing - target.convertedAmount);
          return [
            {
              id: `led-${Date.now()}`,
              srNo: prev.length + 1,
              transactionDate: new Date().toISOString(),
              transactionType: isCredit ? 'Payin Credit' : 'Payout Debit',
              amountType: isCredit ? 'Credit' : 'Debit',
              portalName: target.portalName,
              currency: target.currency,
              paymentMethod: target.paymentMode,
              opening: prevClosing,
              credit: isCredit ? target.convertedAmount : 0,
              debit: isCredit ? 0 : target.convertedAmount,
              closing: nextClosing,
              referenceId: target.displayId,
              remarks: notes || `${target.type} approved`,
            },
            ...prev,
          ];
        });
      }

      pushToast({
        type: status === 'Rejected' ? 'warning' : 'success',
        title: `Transaction ${status}`,
        description: `${target.displayId} updated to ${status}.`,
      });
    },
    [metrics.balance, pushToast, transactions]
  );

  const assignTransactionUserLabel = useCallback(
    (txId: string, label: 'VIP' | 'Repeated' | 'High Risk' | 'Verified') => {
      setTransactions((prev) =>
        prev.map((t) => (t.id === txId ? { ...t, userLabel: label, updatedAt: new Date().toISOString() } : t))
      );
      pushToast({
        type: 'success',
        title: 'User Label Assigned',
        description: `Assigned "${label}" label to transaction.`,
      });
    },
    [pushToast]
  );

  const assignTransactionUserId = useCallback(
    (txId: string, userId: string) => {
      const cleaned = userId.trim();
      if (!cleaned) return;
      setTransactions((prev) =>
        prev.map((t) => (t.id === txId ? { ...t, userId: cleaned, updatedAt: new Date().toISOString() } : t))
      );
      pushToast({
        type: 'success',
        title: 'User ID Assigned',
        description: `Linked user ${cleaned}. Click "Mark As Done" to approve.`,
      });
    },
    [pushToast]
  );

  const togglePayoutProcess = useCallback(
    (txId: string, mode: 'process' | 'send-for-payout') => {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId
            ? {
                ...t,
                transactionStatus: 'Processing',
                payoutProcessState: mode === 'process' ? 'processing' : 'sent',
                payoutTimerSeconds: mode === 'process' ? 172 : 0,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );
      pushToast({
        type: 'info',
        title: mode === 'process' ? 'Payout Timer Started' : 'Sent for Payout',
        description:
          mode === 'process'
            ? 'Verification countdown (02:52) started.'
            : 'Dispatched to payout processing desk.',
      });
    },
    [pushToast]
  );

  const updateTransactionAmount = useCallback(
    (txId: string, amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId
            ? {
                ...t,
                amount,
                convertedAmount: Math.round(amount * t.conversionRate * 100) / 100,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );
      pushToast({
        type: 'success',
        title: 'Amount Updated',
        description: `Transaction amount adjusted to ${amount.toLocaleString('en-IN')}.`,
      });
    },
    [pushToast]
  );

  const uploadTransactionSnapshot = useCallback(
    (txId: string, fileName: string) => {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId
            ? {
                ...t,
                snapshotName: fileName,
                attachmentCount: (t.attachmentCount ?? 0) + 1,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      );
      pushToast({
        type: 'success',
        title: 'Snapshot Uploaded',
        description: `Attached "${fileName}".`,
      });
    },
    [pushToast]
  );

  const resendWebhook = useCallback(
    (txId: string) => {
      const target = transactions.find((t) => t.id === txId);
      const now = new Date().toISOString();
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === txId ? { ...t, webhookStatus: 'Delivered', updatedAt: now } : t
        )
      );
      setWebhooks((prev) =>
        prev.map((w) =>
          w.transactionId === txId || w.id === txId
            ? {
                ...w,
                webhookStatus: 'Delivered',
                httpStatus: 200,
                attempts: w.attempts + 1,
                lastAttemptAt: now,
                responseSnippet: '{"received":true,"ok":200}',
              }
            : w
        )
      );
      pushToast({
        type: 'success',
        title: 'Webhook Delivered',
        description: `Callback re-dispatched for ${target?.displayId ?? txId} (HTTP 200 OK).`,
      });
    },
    [pushToast, transactions]
  );

  const createPortal = useCallback(
    (
      input: Omit<
        Portal,
        | 'id'
        | 'totalVolume'
        | 'transactionCount'
        | 'createdAt'
        | 'verified'
        | 'status'
        | 'currentLimit'
        | 'usedLimit'
        | 'apiKey'
        | 'payoutConfig'
      >
    ): Portal => {
      const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const newPortal: Portal = {
        ...input,
        id: `portal-${Date.now()}`,
        domain: input.domain || `${slug}.demo-cp.in`,
        verified: input.mode === 'Manual',
        status: 'Active',
        currentLimit: 250000,
        usedLimit: 0,
        apiKey: `lp_pk_${slug.slice(0, 8)}_${Math.random().toString(36).slice(2, 12)}`,
        payoutConfig: {
          enabled: true,
          allowedModes: ['UPI', 'IMPS'],
          minPayout: input.minTransactionAmount,
          maxPayout: 50000,
          autoApproveLimit: 5000,
        },
        totalVolume: 0,
        transactionCount: 0,
        createdAt: new Date().toISOString(),
      };
      setPortals((prev) => [newPortal, ...prev]);
      pushToast({
        type: 'success',
        title: 'Portal Created',
        description: `${newPortal.name} (${newPortal.mode} mode) is now active.`,
      });
      return newPortal;
    },
    [pushToast]
  );

  const togglePortalStatus = useCallback(
    (portalId: string) => {
      setPortals((prev) =>
        prev.map((p) =>
          p.id === portalId ? { ...p, status: p.status === 'Active' ? 'Inactive' : 'Active' } : p
        )
      );
      pushToast({ type: 'info', title: 'Portal Status Updated' });
    },
    [pushToast]
  );

  const updatePortal = useCallback(
    (portalId: string, patch: Partial<Portal>) => {
      setPortals((prev) => prev.map((p) => (p.id === portalId ? { ...p, ...patch } : p)));
      pushToast({ type: 'success', title: 'Portal Configuration Saved' });
    },
    [pushToast]
  );

  const rotatePortalKey = useCallback(
    (portalId: string): string => {
      const nextKey = `lp_pk_rot_${Math.random().toString(36).slice(2, 14)}`;
      setPortals((prev) => prev.map((p) => (p.id === portalId ? { ...p, apiKey: nextKey } : p)));
      pushToast({
        type: 'warning',
        title: 'Portal Key Rotated',
        description: 'New API key issued; update your server credentials.',
      });
      return nextKey;
    },
    [pushToast]
  );

  const allocatePortalLimit = useCallback(
    (portalId: string, newLimit: number) => {
      setPortals((prev) => prev.map((p) => (p.id === portalId ? { ...p, currentLimit: newLimit } : p)));
      pushToast({
        type: 'success',
        title: 'Limit Allocated',
        description: `Portal limit updated to ₹${newLimit.toLocaleString('en-IN')}.`,
      });
    },
    [pushToast]
  );

  const updatePortalPayoutConfig = useCallback(
    (portalId: string, config: PortalPayoutConfig) => {
      setPortals((prev) => prev.map((p) => (p.id === portalId ? { ...p, payoutConfig: config } : p)));
      pushToast({ type: 'success', title: 'Payout Configuration Updated' });
    },
    [pushToast]
  );

  const generateLink = useCallback(
    (input: Omit<GeneratedLink, 'id' | 'linkCode' | 'url' | 'status' | 'createdAt' | 'expiresAt'>): GeneratedLink => {
      const code = `LNK-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const now = new Date();
      const exp = new Date(now.getTime() + input.expireMinutes * 60000);
      const link: GeneratedLink = {
        ...input,
        id: `lnk-${Date.now()}`,
        linkCode: code,
        url: `https://pay.lazerpay.online/p/${code}?alias=${encodeURIComponent(input.alias)}`,
        status: 'Active',
        createdAt: now.toISOString(),
        expiresAt: exp.toISOString(),
      };
      setLinks((prev) => [link, ...prev]);
      pushToast({
        type: 'success',
        title: 'Portal Link Generated',
        description: `${code} is ready to share.`,
      });
      return link;
    },
    [pushToast]
  );

  const revokeLink = useCallback(
    (linkId: string) => {
      setLinks((prev) => prev.map((l) => (l.id === linkId ? { ...l, status: 'Revoked' } : l)));
      pushToast({ type: 'warning', title: 'Link Revoked', description: 'The payment link is no longer active.' });
    },
    [pushToast]
  );

  const sendThreadMessage = useCallback((threadId: string, text: string, attachmentName?: string) => {
    if (!text.trim() && !attachmentName) return;
    setThreads((prev) =>
      prev.map((thr) =>
        thr.id === threadId
          ? {
              ...thr,
              messages: [
                ...thr.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'CP',
                  senderName: 'Demo CP',
                  text: text.trim() || `Attached file: ${attachmentName}`,
                  timestamp: new Date().toISOString(),
                  attachmentName,
                },
              ],
            }
          : thr
      )
    );
  }, []);

  const updateThreadStatus = useCallback(
    (threadId: string, status: 'Pending' | 'Resolved' | 'Rejected', resolvedMessage?: string) => {
      const thr = threads.find((t) => t.id === threadId);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                status,
                resolvedMessage: resolvedMessage ?? (status === 'Resolved' ? 'Fund Received & Verified' : status === 'Rejected' ? 'Rejected by CP' : undefined),
                messages: [
                  ...t.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'SYSTEM',
                    senderName: 'System',
                    text: `Thread ${t.threadCode} marked as ${status}${resolvedMessage ? `: ${resolvedMessage}` : ''}.`,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : t
        )
      );

      if (thr && status === 'Resolved') {
        const linkedTx = transactions.find((tx) => tx.displayId === thr.transactionId);
        if (linkedTx && linkedTx.reviewStatus !== 'Approved') {
          updateTransactionStatus(linkedTx.id, 'Approved', `Resolved via Thread ${thr.threadCode}`);
          return;
        }
      }

      pushToast({
        type: status === 'Rejected' ? 'warning' : 'success',
        title: `Thread ${status}`,
        description: `Thread ${thr?.threadCode ?? ''} updated.`,
      });
    },
    [pushToast, threads, transactions, updateTransactionStatus]
  );

  const toggleThreadMode = useCallback((threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, assignedMode: t.assignedMode === 'Branch' ? 'Head' : 'Branch' } : t))
    );
  }, []);

  const toggleCurrencyEnabled = useCallback(
    (currencyId: string) => {
      setCurrencies((prev) => prev.map((c) => (c.id === currencyId ? { ...c, enabled: !c.enabled, updatedAt: new Date().toISOString() } : c)));
      pushToast({ type: 'info', title: 'Currency Allotment Updated' });
    },
    [pushToast]
  );

  const updateCurrencyLimits = useCallback(
    (currencyId: string, minAmount: number, maxAmount: number, dailyCap: number) => {
      setCurrencies((prev) =>
        prev.map((c) =>
          c.id === currencyId ? { ...c, minAmount, maxAmount, dailyCap, updatedAt: new Date().toISOString() } : c
        )
      );
      pushToast({ type: 'success', title: 'Limits Updated', description: 'Currency allotment thresholds saved.' });
    },
    [pushToast]
  );

  const createBalanceRequest = useCallback(
    (input: Omit<BalanceRequestLog, 'id' | 'requestId' | 'status' | 'requestedAt'>): BalanceRequestLog => {
      const req: BalanceRequestLog = {
        ...input,
        id: `req-${Date.now()}`,
        requestId: `BR-2026-${Math.floor(4500 + Math.random() * 5000)}`,
        status: 'Pending',
        requestedAt: new Date().toISOString(),
      };
      setBalanceRequests((prev) => [req, ...prev]);
      pushToast({
        type: 'success',
        title: 'Balance Request Submitted',
        description: `${req.requestId} queued for settlement review.`,
      });
      return req;
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setMetrics(INITIAL_METRICS);
    setPortals(INITIAL_PORTALS);
    setTransactions(INITIAL_TRANSACTIONS);
    setWebhooks(INITIAL_WEBHOOKS);
    setThreads(INITIAL_THREADS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setLedger(INITIAL_LEDGER);
    setLinks(INITIAL_LINKS);
    setCurrencies(INITIAL_CURRENCIES);
    setBalanceRequests(INITIAL_BALANCE_REQUESTS);
    pushToast({ type: 'info', title: 'Demo Data Restored' });
  }, [pushToast]);

  const effectiveMetrics = useMemo<MetricSummary>(() => {
    if (activeRole === 'commerce-partner') return metrics;
    return activeAccount.metrics;
  }, [activeAccount.metrics, activeRole, metrics]);

  const value = useMemo<PartnerContextValue>(
    () => ({
      isAuthenticated,
      activeRole,
      activeAccount,
      partnerEmail: activeAccount.email,
      partnerName: activeAccount.name,
      partnerRole: activeAccount.roleLabel,
      darkMode,
      sidebarCollapsed,
      activeTimezone,
      timeFormat,
      workSeconds,
      metrics: effectiveMetrics,
      portals,
      users,
      transactions,
      webhooks,
      threads,
      notifications,
      ledger,
      inventory,
      links,
      currencies,
      balanceRequests,
      toasts,
      chiefManagers,
      chiefHeads,
      pendingBranchRequests,
      affiliates,
      resolvedNotifications,
      branches,
      entityLimitLogs,
      headInventory,
      deductRequests,
      headPayinOnline,
      headCooldownSec,
      headScheduledLogoutSec,
      login,
      switchAccount,
      logout,
      toggleHeadPayin,
      scheduleHeadLogout,
      addChiefManager,
      updateChiefManager,
      toggleChiefManagerStatus,
      addChiefHead,
      updateChiefHead,
      toggleChiefHeadStatus,
      toggleChiefHeadPromo,
      generateHeadPromoCode,
      resolvePendingBranch,
      addAffiliate,
      allocateEntityLimit,
      addBranch,
      toggleBranchStatus,
      addHeadInventory,
      updateHeadInventory,
      toggleHeadInventoryLive,
      softDeleteHeadInventory,
      restoreHeadInventory,
      createDeductRequest,
      respondDeductRequest,
      toggleDarkMode,
      toggleSidebarCollapsed,
      setActiveTimezone,
      setTimeFormat,
      pushToast,
      dismissToast,
      markNotificationRead,
      markAllNotificationsRead,
      refreshNotifications,
      createTransaction,
      updateTransactionStatus,
      assignTransactionUserLabel,
      assignTransactionUserId,
      togglePayoutProcess,
      updateTransactionAmount,
      uploadTransactionSnapshot,
      resendWebhook,
      createPortal,
      togglePortalStatus,
      updatePortal,
      rotatePortalKey,
      allocatePortalLimit,
      updatePortalPayoutConfig,
      generateLink,
      revokeLink,
      sendThreadMessage,
      updateThreadStatus,
      toggleThreadMode,
      toggleCurrencyEnabled,
      updateCurrencyLimits,
      createBalanceRequest,
      resetDemoData,
    }),
    [
      isAuthenticated,
      activeRole,
      activeAccount,
      darkMode,
      sidebarCollapsed,
      activeTimezone,
      timeFormat,
      workSeconds,
      effectiveMetrics,
      portals,
      users,
      transactions,
      webhooks,
      threads,
      notifications,
      ledger,
      inventory,
      links,
      currencies,
      balanceRequests,
      toasts,
      chiefManagers,
      chiefHeads,
      pendingBranchRequests,
      affiliates,
      resolvedNotifications,
      branches,
      entityLimitLogs,
      headInventory,
      deductRequests,
      headPayinOnline,
      headCooldownSec,
      headScheduledLogoutSec,
      login,
      switchAccount,
      logout,
      toggleHeadPayin,
      scheduleHeadLogout,
      addChiefManager,
      updateChiefManager,
      toggleChiefManagerStatus,
      addChiefHead,
      updateChiefHead,
      toggleChiefHeadStatus,
      toggleChiefHeadPromo,
      generateHeadPromoCode,
      resolvePendingBranch,
      addAffiliate,
      allocateEntityLimit,
      addBranch,
      toggleBranchStatus,
      addHeadInventory,
      updateHeadInventory,
      toggleHeadInventoryLive,
      softDeleteHeadInventory,
      restoreHeadInventory,
      createDeductRequest,
      respondDeductRequest,
      toggleDarkMode,
      toggleSidebarCollapsed,
      pushToast,
      dismissToast,
      markNotificationRead,
      markAllNotificationsRead,
      refreshNotifications,
      createTransaction,
      updateTransactionStatus,
      assignTransactionUserLabel,
      assignTransactionUserId,
      togglePayoutProcess,
      updateTransactionAmount,
      uploadTransactionSnapshot,
      resendWebhook,
      createPortal,
      togglePortalStatus,
      updatePortal,
      rotatePortalKey,
      allocatePortalLimit,
      updatePortalPayoutConfig,
      generateLink,
      revokeLink,
      sendThreadMessage,
      updateThreadStatus,
      toggleThreadMode,
      toggleCurrencyEnabled,
      updateCurrencyLimits,
      createBalanceRequest,
      resetDemoData,
    ]
  );

  return <PartnerContext.Provider value={value}>{children}</PartnerContext.Provider>;
};

export function usePartner(): PartnerContextValue {
  const ctx = useContext(PartnerContext);
  if (!ctx) throw new Error('usePartner must be used inside PartnerProvider');
  return ctx;
}
