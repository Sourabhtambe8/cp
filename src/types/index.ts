export type CurrencyCode = 'INR' | 'USDT' | 'AED' | 'BDT' | 'PKR';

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

export type ReviewStatus =
  | 'Pending'
  | 'Approved'
  | 'Hold'
  | 'Rejected'
  | 'Action Required';

export type WebhookStatus = 'Delivered' | 'Pending' | 'Failed' | 'Retrying';

export type UserType = 'Existing User' | 'New User';

export type PortalMode = 'Manual' | 'Automatic';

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
  category: 'Auto' | 'Manual';
  reviewStatus: ReviewStatus;
  webhookStatus: WebhookStatus;
  userStatus: 'Verified' | 'Active' | 'Flagged';
  inventoryId?: string;
  inventoryDetails?: string;
  beneficiaryAccount?: string;
  cryptoNetwork?: string;
  cryptoAddress?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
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
