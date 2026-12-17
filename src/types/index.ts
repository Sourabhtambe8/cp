export type CurrencyCode =
  | 'INR'
  | 'USDT'
  | 'AED'
  | 'BDT'
  | 'PKR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'SGD'
  | 'MYR';

export type PaymentMode =
  | 'UPI'
  | 'IMPS'
  | 'NEFT'
  | 'RTGS'
  | 'Bank Transfer'
  | 'AANI'
  | 'Crypto TRC20'
  | 'Crypto ERC20';

export type TransactionType = 'PAYIN' | 'PAYOUT';

export type TransactionStatus = 'Pending' | 'Success' | 'Failed' | 'Processing';

export type ReviewStatus =
  | 'Pending'
  | 'Approved'
  | 'Under Review'
  | 'Hold'
  | 'Rejected'
  | 'Action Required';

export type WebhookStatus = 'Delivered' | 'Pending' | 'Failed' | 'Retrying';

export type UserType = 'Existing User' | 'New User';

export type PortalMode = 'Manual' | 'Automatic';

export interface PortalPayoutConfig {
  enabled: boolean;
  allowedModes: PaymentMode[];
  minPayout: number;
  maxPayout: number;
  autoApproveLimit: number;
}

export interface Portal {
  id: string;
  name: string;
  domain: string;
  mode: PortalMode;
  verified: boolean;
  status: 'Active' | 'Inactive';
  minTransactionAmount: number;
  currency: CurrencyCode;
  amountEditable: boolean;
  whitelistedIp: string;
  payinCallbackUrl?: string;
  payoutCallbackUrl?: string;
  verifyUserCallbackUrl?: string;
  hsmSecurity: boolean;
  currentLimit: number;
  usedLimit: number;
  apiKey: string;
  payoutConfig: PortalPayoutConfig;
  totalVolume: number;
  transactionCount: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  displayId: string;
  type: TransactionType;
  portalId: string;
  portalName: string;
  portalDomain: string;
  userId: string;
  userType: UserType;
  repeatedUser: boolean;
  amount: number;
  currency: CurrencyCode;
  convertedAmount: number;
  conversionRate: number;
  paymentMode: PaymentMode;
  utr: string;
  utrPriorityStar?: boolean;
  category: 'Auto' | 'Manual';
  transactionStatus: TransactionStatus;
  reviewStatus: ReviewStatus;
  webhookStatus: WebhookStatus;
  userStatus: 'Verified' | 'Active' | 'Flagged';
  holderName?: string;
  upiId?: string;
  accountNo?: string;
  ifscCode?: string;
  tagCode?: string;
  timeAgoLabel?: string;
  isQuickApprove?: boolean;
  payoutProcessState?: 'idle' | 'processing' | 'sent';
  payoutTimerSeconds?: number;
  userLabel?: 'VIP' | 'Repeated' | 'High Risk' | 'Verified' | null;
  actionVariant?: 'paid-by-branch' | 'missing-user-id' | 'thread-payin' | 'thread-payout';
  paidByBranch?: boolean;
  branchCountdownSec?: number;
  attachmentCount?: number;
  snapshotName?: string;
  timeCrossed?: boolean;
  linkedAccounts?: string[];
  totalPayinCount?: number;
  userTotalPayinAmount?: number;
  inventoryId?: string;
  inventoryDetails?: string;
  beneficiaryAccount?: string;
  cryptoNetwork?: string;
  cryptoAddress?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookLog {
  id: string;
  webhookId: string;
  transactionId: string;
  displayId: string;
  type: TransactionType;
  portalName: string;
  portalDomain: string;
  userId: string;
  utr: string;
  amount: number;
  currency: CurrencyCode;
  paymentMode: PaymentMode;
  category: 'Auto' | 'Manual';
  callbackUrl: string;
  httpStatus: number;
  attempts: number;
  webhookStatus: WebhookStatus;
  reviewStatus: ReviewStatus;
  lastAttemptAt: string;
  responseSnippet: string;
}

export interface ThreadMessage {
  id: string;
  sender: 'HEAD' | 'CP' | 'SYSTEM';
  senderName: string;
  text: string;
  timestamp: string;
  attachmentName?: string;
}

export interface SupportThread {
  id: string;
  threadCode: string;
  type: TransactionType;
  portalName: string;
  transactionId: string;
  amount: number;
  currency: CurrencyCode;
  queryMessage: string;
  resolvedMessage?: string;
  status: 'Pending' | 'Resolved' | 'Rejected';
  assignedMode: 'Branch' | 'Head';
  senderRole: string;
  createdAt: string;
  ageLabel: string;
  messages: ThreadMessage[];
}

export interface BalanceLedgerEntry {
  id: string;
  srNo: number;
  transactionDate: string;
  transactionType: 'Payin Credit' | 'Payout Debit' | 'Royalty Credit' | 'Settlement' | 'Manual Adjustment';
  amountType: 'Credit' | 'Debit';
  portalName: string;
  currency: CurrencyCode;
  paymentMethod: PaymentMode;
  opening: number;
  credit: number;
  debit: number;
  closing: number;
  referenceId: string;
  remarks: string;
}

export interface InventoryRecord {
  id: string;
  inventoryCode: string;
  bankOrProvider: string;
  accountLabel: string;
  upiIdOrAccount: string;
  mode: PaymentMode;
  currency: CurrencyCode;
  portalName: string;
  dailyLimit: number;
  usedToday: number;
  availableLimit: number;
  status: 'Active' | 'Cooling' | 'Exhausted';
  lastUsedAt: string;
}

export interface GeneratedLink {
  id: string;
  linkCode: string;
  url: string;
  type: 'Pay In' | 'Pay Out';
  portalName: string;
  alias: string;
  currency: CurrencyCode;
  userId: string;
  mode: PaymentMode;
  expireMinutes: number;
  userType: UserType;
  status: 'Active' | 'Used' | 'Expired' | 'Revoked';
  createdAt: string;
  expiresAt: string;
}

export interface CurrencyAllotment {
  id: string;
  currency: CurrencyCode;
  currencyName: string;
  symbol: string;
  supportedModes: PaymentMode[];
  minAmount: number;
  maxAmount: number;
  dailyCap: number;
  payinFeePct: number;
  payoutFeePct: number;
  exchangeRateToInr: number;
  enabled: boolean;
  updatedAt: string;
}

export interface BalanceRequestLog {
  id: string;
  requestId: string;
  requestType: 'Balance Top-Up' | 'Exposure Increase' | 'Settlement Payout';
  amount: number;
  currency: CurrencyCode;
  referenceUtr: string;
  paymentMode: PaymentMode;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  reviewedAt?: string;
  remarks: string;
  reviewerNotes?: string;
}

export interface NotificationItem {
  id: string;
  category: 'UPI' | 'Bank' | 'Payout' | 'AANI' | 'Crypto';
  kind: 'hold' | 'approved' | 'alert';
  title: string;
  message: string;
  timestampLabel: string;
  fullTimestamp: string;
  unread: boolean;
  targetRoute: string;
}

export interface PartnerUserSummary {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  portalName: string;
  userType: UserType;
  repeatedUser: boolean;
  kycStatus: 'Verified' | 'Pending' | 'Flagged';
  totalPayins: number;
  totalPayouts: number;
  lastActiveAt: string;
  riskScore: 'Low' | 'Medium' | 'Elevated';
}

export interface MetricSummary {
  payin: number;
  payout: number;
  royalty: number;
  exposure: number;
  balance: number;
}

export type PortalRole = 'commerce-partner' | 'chief' | 'head';

export interface CommissionRates {
  p2pPayin: number;
  p2pPayout: number;
  p2pFtt: number;
  p2aPayin: number;
  p2aPayout: number;
  p2aFtt: number;
}

export interface PortalAccount {
  email: string;
  password: string;
  name: string;
  initials: string;
  role: PortalRole;
  roleLabel: string;
  dashboardRoute: string;
  rates: CommissionRates;
  totalLimit: number;
  availableLimit: number;
  distributedLimit: number;
  metrics: MetricSummary;
}

export interface ChiefManagerEntity {
  id: string;
  name: string;
  email: string;
  additionalInfo: string;
  availableLimit: number;
  exposure: number;
  netBalance: number;
  status: 'Active' | 'Inactive';
  creditRequests: boolean;
  payoutEnabled: boolean;
  p2pEnabled: boolean;
  p2aEnabled: boolean;
  rates: CommissionRates;
  createdAt: string;
}

export interface ChiefHeadEntity {
  id: string;
  name: string;
  email: string;
  additionalInfo: string;
  flowType: 'Regular' | 'Cash';
  availableLimit: number;
  exposure: number;
  netBalance: number;
  status: 'Active' | 'Inactive';
  promoStatus: boolean;
  promoCode?: string;
  creditRequests: boolean;
  payoutEnabled: boolean;
  p2pEnabled: boolean;
  p2aEnabled: boolean;
  rates: CommissionRates;
  createdAt: string;
}

export interface PendingBranchRequest {
  id: string;
  branchName: string;
  email: string;
  headName: string;
  source: 'Promo' | 'Direct' | 'Head Affiliated';
  domain: string;
  requestedLimit: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
}

export interface AffiliateEntity {
  id: string;
  name: string;
  headId: string;
  headName: string;
  quantity: number;
  limitAmount: number;
  p2pEnabled: boolean;
  p2aEnabled: boolean;
  rates: CommissionRates;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface BranchEntity {
  id: string;
  fullName: string;
  email: string;
  status: 'Active' | 'Inactive';
  creditRequestAllowed: boolean;
  payoutAllowed: boolean;
  p2pEnabled: boolean;
  p2aEnabled: boolean;
  availableLimit: number;
  rates: CommissionRates;
  createdAt: string;
}

export interface ResolvedPercentageNotification {
  id: string;
  displayId: string;
  actorRole: 'CHIEF' | 'HEAD' | 'MANAGER';
  actorName: string;
  previousRates: CommissionRates;
  newRates: CommissionRates;
  status: 'Applied' | 'Pending' | 'Blocked';
  blockerNote?: string;
  createdAt: string;
}

export interface EntityLimitLog {
  id: string;
  dateTime: string;
  beforeBalance: number;
  transactionDelta: number;
  rewardDelta: number;
  totalBalance: number;
  limits: number;
  remarks: string;
}

export interface HeadInventorySource {
  id: string;
  inventoryCode: string;
  categoryFlow: 'P2P' | 'P2A';
  inventoryType: 'All' | 'Payin' | 'Payout';
  currency: CurrencyCode;
  mode: PaymentMode;
  accountOrVpa: string;
  holderName: string;
  bankName?: string;
  ifsc?: string;
  accountType?: 'Saving' | 'Current';
  apiName?: string;
  apiUrl?: string;
  assignedTo: string;
  availableLimit: number;
  minLimit: number;
  maxLimit: number;
  capacityMin: number;
  capacityMax: number;
  capacityQty: number;
  availableQty: number;
  limitTime?: string;
  fttAccepted: boolean;
  singleShot: boolean;
  liveStatus: boolean;
  status: 'Active' | 'Archive' | 'Deleted';
  createdAt: string;
}

export interface DeductRequestRecord {
  id: string;
  requestId: string;
  requestType: 'Cash Against Credit' | 'Cash Request' | 'Fund Out';
  direction: 'Sent' | 'Received';
  entityName: string;
  entityRole: 'Chief' | 'Head' | 'Manager' | 'Branch';
  amount: number;
  currency: CurrencyCode;
  status: 'Pending' | 'Processing' | 'Accepted' | 'Rejected';
  remarks: string;
  createdAt: string;
}
