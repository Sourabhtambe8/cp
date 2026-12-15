import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BalanceLedgerEntry,
  BalanceRequestLog,
  CurrencyAllotment,
  CurrencyCode,
  GeneratedLink,
  InventoryRecord,
  MetricSummary,
  NotificationItem,
  PartnerUserSummary,
  PaymentMode,
  Portal,
  PortalPayoutConfig,
  ReviewStatus,
  SupportThread,
  Transaction,
  TransactionType,
  UserType,
  WebhookLog,
} from '../types';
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
  login: (email: string) => void;
  logout: () => void;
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

  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem('lazerpay_cp_dark') === 'true');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [activeTimezone, setActiveTimezone] = useState<string>('System');
  const [timeFormat, setTimeFormat] = useState<'12H' | '24H'>('24H');
  // Matches the 97h+ active session timer observed on the reference portal
  const [workSeconds, setWorkSeconds] = useState<number>(97 * 3600 + 6 * 60 + 21);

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

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('lazerpay_cp_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWorkSeconds((prev) => prev + 1);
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

  const login = useCallback((email: string) => {
    localStorage.setItem('lazerpay_cp_auth', 'true');
    localStorage.setItem('lazerpay_cp_email', email || 'demo.cp@lazerpay.online');
    setIsAuthenticated(true);
    pushToast({ type: 'success', title: 'Signed in to LazerPay', description: 'Welcome back, Demo CP!' });
  }, [pushToast]);

  const logout = useCallback(() => {
    localStorage.setItem('lazerpay_cp_auth', 'false');
    setIsAuthenticated(false);
    pushToast({ type: 'info', title: 'Session Ended', description: 'You have clocked out and signed out safely.' });
  }, [pushToast]);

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

  const value = useMemo<PartnerContextValue>(
    () => ({
      isAuthenticated,
      partnerEmail: localStorage.getItem('lazerpay_cp_email') || 'demo.cp@lazerpay.online',
      partnerName: 'Demo CP',
      partnerRole: 'Commerce Partner',
      darkMode,
      sidebarCollapsed,
      activeTimezone,
      timeFormat,
      workSeconds,
      metrics,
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
      login,
      logout,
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
      darkMode,
      sidebarCollapsed,
      activeTimezone,
      timeFormat,
      workSeconds,
      metrics,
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
      login,
      logout,
      toggleDarkMode,
      toggleSidebarCollapsed,
      pushToast,
      dismissToast,
      markNotificationRead,
      markAllNotificationsRead,
      refreshNotifications,
      createTransaction,
      updateTransactionStatus,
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
