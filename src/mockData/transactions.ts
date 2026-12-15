import {
  CurrencyCode,
  PaymentMode,
  ReviewStatus,
  Transaction,
  TransactionStatus,
  TransactionType,
  WebhookStatus,
} from '../types';
import { MOCK_PORTALS } from './portals';
import { MOCK_USERS } from './users';

interface SeedTxSpec {
  idx: number;
  type: TransactionType;
  portalIdx: number;
  userIdx: number;
  amount: number;
  currency: CurrencyCode;
  mode: PaymentMode;
  category: 'Auto' | 'Manual';
  txStatus: TransactionStatus;
  reviewStatus: ReviewStatus;
  webhookStatus: WebhookStatus;
  hoursAgo: number;
  remarks: string;
  beneficiary?: string;
  inventory?: string;
}

const SPECS: SeedTxSpec[] = [
  // 12 Pending Pay-Ins (Live Status + List View + Funds Report)
  { idx: 101, type: 'PAYIN', portalIdx: 0, userIdx: 0, amount: 4500, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 1, remarks: 'Awaiting UTR bank match on HDFC Collect', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 102, type: 'PAYIN', portalIdx: 1, userIdx: 1, amount: 12800, currency: 'INR', mode: 'IMPS', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 2, remarks: 'IMPS reference submitted by user', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 103, type: 'PAYIN', portalIdx: 2, userIdx: 2, amount: 7250, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 3, remarks: 'QR collect confirmation in flight', inventory: 'Axis Backup QR • ****7721' },
  { idx: 104, type: 'PAYIN', portalIdx: 3, userIdx: 3, amount: 150, currency: 'USDT', mode: 'Crypto TRC20', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 4, remarks: '11/19 TRON block confirmations', inventory: 'TRON Treasury Vault #02' },
  { idx: 105, type: 'PAYIN', portalIdx: 4, userIdx: 4, amount: 24000, currency: 'INR', mode: 'NEFT', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 5, remarks: 'NEFT batch UTR queued for verification', inventory: 'Kotak Settlement • ****3319' },
  { idx: 106, type: 'PAYIN', portalIdx: 5, userIdx: 5, amount: 3600, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 6, remarks: 'Customer uploaded screenshot proof', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 107, type: 'PAYIN', portalIdx: 7, userIdx: 6, amount: 9500, currency: 'INR', mode: 'IMPS', category: 'Auto', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 7, remarks: 'Nodal bank reconciliation pending', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 108, type: 'PAYIN', portalIdx: 8, userIdx: 7, amount: 1850, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 8, remarks: 'Manual kiosk entry pending verification', inventory: 'Axis Backup QR • ****7721' },
  { idx: 109, type: 'PAYIN', portalIdx: 0, userIdx: 8, amount: 16400, currency: 'INR', mode: 'RTGS', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 10, remarks: 'High-value RTGS deposit queued', inventory: 'Kotak Settlement • ****3319' },
  { idx: 110, type: 'PAYIN', portalIdx: 1, userIdx: 9, amount: 5200, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 11, remarks: 'UPI intent pending callback', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 111, type: 'PAYIN', portalIdx: 2, userIdx: 0, amount: 8900, currency: 'INR', mode: 'Bank Transfer', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 13, remarks: 'Manual bank deposit slip attached', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 112, type: 'PAYIN', portalIdx: 6, userIdx: 10, amount: 420, currency: 'AED', mode: 'AANI', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 15, remarks: 'AANI instant rail awaiting settlement', inventory: 'Emirates AANI Pool • ****1104' },

  // 10 Pending Payouts (Live Status + List View + Funds Report)
  { idx: 201, type: 'PAYOUT', portalIdx: 0, userIdx: 0, amount: 3400, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 1, remarks: 'Queued for CP payout approval', beneficiary: 'aarav.k@okhdfcbank' },
  { idx: 202, type: 'PAYOUT', portalIdx: 1, userIdx: 1, amount: 8500, currency: 'INR', mode: 'IMPS', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 2, remarks: 'Beneficiary IFSC validated', beneficiary: 'ICIC0000412 • ****8812' },
  { idx: 203, type: 'PAYOUT', portalIdx: 2, userIdx: 2, amount: 14200, currency: 'INR', mode: 'NEFT', category: 'Auto', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 4, remarks: 'Scheduled NEFT disbursement window', beneficiary: 'HDFC0001120 • ****3920' },
  { idx: 204, type: 'PAYOUT', portalIdx: 3, userIdx: 3, amount: 95, currency: 'USDT', mode: 'Crypto TRC20', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 5, remarks: 'Awaiting treasury multisig sign-off', beneficiary: 'TR9xP2m...4kW8L' },
  { idx: 205, type: 'PAYOUT', portalIdx: 4, userIdx: 4, amount: 19500, currency: 'INR', mode: 'IMPS', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 6, remarks: 'Repeated verified beneficiary', beneficiary: 'SBIN0004412 • ****8831' },
  { idx: 206, type: 'PAYOUT', portalIdx: 5, userIdx: 5, amount: 2200, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 8, remarks: 'Merchant withdrawal queued', beneficiary: 'karthik.s@oksbi' },
  { idx: 207, type: 'PAYOUT', portalIdx: 7, userIdx: 6, amount: 6100, currency: 'INR', mode: 'Bank Transfer', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 9, remarks: 'Awaiting CP confirmation', beneficiary: 'UTIB0000319 • ****5501' },
  { idx: 208, type: 'PAYOUT', portalIdx: 8, userIdx: 8, amount: 4800, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 12, remarks: 'Refund disbursement pending', beneficiary: 'meera.iyer@ybl' },
  { idx: 209, type: 'PAYOUT', portalIdx: 0, userIdx: 9, amount: 11250, currency: 'INR', mode: 'IMPS', category: 'Auto', txStatus: 'Processing', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 14, remarks: 'IMPS penny-drop verified', beneficiary: 'KKBK0000958 • ****1944' },
  { idx: 210, type: 'PAYOUT', portalIdx: 4, userIdx: 11, amount: 7500, currency: 'INR', mode: 'NEFT', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Pending', webhookStatus: 'Pending', hoursAgo: 16, remarks: 'Vendor settlement payout', beneficiary: 'HDFC0002841 • ****7730' },

  // 6 Action Required / Hold items (Dashboard Action Required column + Threads)
  { idx: 301, type: 'PAYOUT', portalIdx: 0, userIdx: 0, amount: 1320, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Action Required', webhookStatus: 'Pending', hoursAgo: 18, remarks: 'Hold by CP request (Thread 1F67DE6)', beneficiary: 'aarav.k@okhdfcbank' },
  { idx: 302, type: 'PAYIN', portalIdx: 1, userIdx: 1, amount: 6500, currency: 'INR', mode: 'IMPS', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Action Required', webhookStatus: 'Pending', hoursAgo: 20, remarks: 'UTR mismatch reported by user (Thread 2A91BC4)', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 303, type: 'PAYOUT', portalIdx: 2, userIdx: 7, amount: 4500, currency: 'INR', mode: 'Bank Transfer', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Hold', webhookStatus: 'Pending', hoursAgo: 22, remarks: 'Beneficiary name mismatch under review (Thread 3C18EF2)', beneficiary: 'SBIN0001920 • ****6102' },
  { idx: 304, type: 'PAYIN', portalIdx: 4, userIdx: 4, amount: 18900, currency: 'INR', mode: 'NEFT', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Action Required', webhookStatus: 'Failed', hoursAgo: 26, remarks: 'Partial payment received — awaiting balance (Thread 4D72AA9)', inventory: 'Kotak Settlement • ****3319' },
  { idx: 305, type: 'PAYOUT', portalIdx: 7, userIdx: 6, amount: 3100, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Pending', reviewStatus: 'Hold', webhookStatus: 'Pending', hoursAgo: 30, remarks: 'NPCI timeout — verify beneficiary credit (Thread 5E40CC1)', beneficiary: 'ananya.v@okicici' },
  { idx: 306, type: 'PAYIN', portalIdx: 3, userIdx: 3, amount: 240, currency: 'USDT', mode: 'Crypto TRC20', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Action Required', webhookStatus: 'Pending', hoursAgo: 34, remarks: 'TxHash submitted without memo tag (Thread 6F88DD3)', inventory: 'TRON Treasury Vault #02' },

  // 20 Settled / Under Review / Approved / Failed Historical Records (total = 48)
  { idx: 401, type: 'PAYIN', portalIdx: 0, userIdx: 0, amount: 25000, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 38, remarks: 'Instant UPI settlement verified', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 402, type: 'PAYIN', portalIdx: 1, userIdx: 1, amount: 15000, currency: 'INR', mode: 'IMPS', category: 'Manual', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Failed', hoursAgo: 42, remarks: 'Merchant endpoint returned HTTP 504 — eligible for resend', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 403, type: 'PAYIN', portalIdx: 2, userIdx: 2, amount: 10500, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 46, remarks: 'Auto-approved via QR collect', inventory: 'Axis Backup QR • ****7721' },
  { idx: 404, type: 'PAYIN', portalIdx: 3, userIdx: 3, amount: 180, currency: 'USDT', mode: 'Crypto TRC20', category: 'Manual', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 50, remarks: '19/19 network confirmations complete', inventory: 'TRON Treasury Vault #02' },
  { idx: 405, type: 'PAYIN', portalIdx: 4, userIdx: 4, amount: 42000, currency: 'INR', mode: 'RTGS', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 55, remarks: 'Corporate treasury settlement', inventory: 'Kotak Settlement • ****3319' },
  { idx: 406, type: 'PAYIN', portalIdx: 5, userIdx: 5, amount: 6800, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Failed', hoursAgo: 60, remarks: 'SSL handshake timeout on callback', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 407, type: 'PAYIN', portalIdx: 7, userIdx: 6, amount: 19200, currency: 'INR', mode: 'IMPS', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 66, remarks: 'Settled via ICICI Nodal Pool', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 408, type: 'PAYIN', portalIdx: 8, userIdx: 7, amount: 4300, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Failed', reviewStatus: 'Rejected', webhookStatus: 'Delivered', hoursAgo: 72, remarks: 'Duplicate UTR rejected by risk desk', inventory: 'Axis Backup QR • ****7721' },
  { idx: 409, type: 'PAYIN', portalIdx: 0, userIdx: 8, amount: 31500, currency: 'INR', mode: 'NEFT', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 80, remarks: 'NEFT credit reconciled', inventory: 'Kotak Settlement • ****3319' },
  { idx: 410, type: 'PAYIN', portalIdx: 2, userIdx: 9, amount: 8400, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Processing', reviewStatus: 'Under Review', webhookStatus: 'Retrying', hoursAgo: 86, remarks: 'Velocity check under review', inventory: 'HDFC Merchant UPI • ****4410' },
  { idx: 411, type: 'PAYIN', portalIdx: 4, userIdx: 11, amount: 12000, currency: 'INR', mode: 'Bank Transfer', category: 'Manual', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Failed', hoursAgo: 92, remarks: 'Callback returned 502 Bad Gateway', inventory: 'ICICI Nodal Pool • ****9082' },
  { idx: 412, type: 'PAYIN', portalIdx: 9, userIdx: 10, amount: 5500, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Failed', reviewStatus: 'Rejected', webhookStatus: 'Delivered', hoursAgo: 98, remarks: 'Order expired before payment confirmation', inventory: 'Axis Backup QR • ****7721' },
  { idx: 413, type: 'PAYOUT', portalIdx: 0, userIdx: 0, amount: 12400, currency: 'INR', mode: 'IMPS', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 40, remarks: 'Instant IMPS payout settled', beneficiary: 'HDFC0001204 • ****9281' },
  { idx: 414, type: 'PAYOUT', portalIdx: 1, userIdx: 1, amount: 6500, currency: 'INR', mode: 'UPI', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 48, remarks: 'Beneficiary UPI credited', beneficiary: 'priya.nair@okaxis' },
  { idx: 415, type: 'PAYOUT', portalIdx: 2, userIdx: 2, amount: 19800, currency: 'INR', mode: 'NEFT', category: 'Manual', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Failed', hoursAgo: 54, remarks: 'Payout settled; webhook 408 timeout', beneficiary: 'ICIC0000841 • ****4402' },
  { idx: 416, type: 'PAYOUT', portalIdx: 4, userIdx: 4, amount: 28900, currency: 'INR', mode: 'RTGS', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 62, remarks: 'High-value merchant settlement', beneficiary: 'SBIN0004412 • ****8831' },
  { idx: 417, type: 'PAYOUT', portalIdx: 5, userIdx: 5, amount: 3200, currency: 'INR', mode: 'UPI', category: 'Manual', txStatus: 'Failed', reviewStatus: 'Rejected', webhookStatus: 'Delivered', hoursAgo: 70, remarks: 'Invalid beneficiary VPA', beneficiary: 'karthik.invalid@upi' },
  { idx: 418, type: 'PAYOUT', portalIdx: 7, userIdx: 6, amount: 11000, currency: 'INR', mode: 'IMPS', category: 'Auto', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Retrying', hoursAgo: 78, remarks: 'Webhook retry #2 queued', beneficiary: 'UTIB0000319 • ****5501' },
  { idx: 419, type: 'PAYOUT', portalIdx: 8, userIdx: 8, amount: 7400, currency: 'INR', mode: 'Bank Transfer', category: 'Manual', txStatus: 'Processing', reviewStatus: 'Under Review', webhookStatus: 'Pending', hoursAgo: 84, remarks: 'Compliance verification in progress', beneficiary: 'KKBK0000958 • ****1944' },
  { idx: 420, type: 'PAYOUT', portalIdx: 3, userIdx: 3, amount: 110, currency: 'USDT', mode: 'Crypto TRC20', category: 'Manual', txStatus: 'Success', reviewStatus: 'Approved', webhookStatus: 'Delivered', hoursAgo: 96, remarks: 'TRC20 hash confirmed on-chain', beneficiary: 'TX8mP3k...9vQ2L' },
];

const BASE_TIME = new Date('2026-12-14T12:00:00Z').getTime();

export const MOCK_TRANSACTIONS: Transaction[] = SPECS.map((s) => {
  const portal = MOCK_PORTALS[s.portalIdx];
  const user = MOCK_USERS[s.userIdx];
  const rate = s.currency === 'USDT' ? 84.5 : s.currency === 'AED' ? 23 : 1;
  const created = new Date(BASE_TIME - s.hoursAgo * 3600 * 1000).toISOString();
  const updated = new Date(BASE_TIME - (s.hoursAgo - 0.15) * 3600 * 1000).toISOString();
  const prefix = s.type === 'PAYIN' ? 'LP-IN' : 'LP-OUT';
  const utr = s.mode.startsWith('Crypto')
    ? `0x${(s.idx * 7919).toString(16)}a8e2c77b1d${s.idx}`
    : `6318${String(40000000 + s.idx * 13729).slice(0, 8)}`;

  return {
    id: `tx-${s.idx}`,
    displayId: `${prefix}-88${s.idx}`,
    type: s.type,
    portalId: portal.id,
    portalName: portal.name,
    portalDomain: portal.domain,
    userId: user.userId,
    userType: user.userType,
    repeatedUser: user.repeatedUser,
    amount: s.amount,
    currency: s.currency,
    convertedAmount: Math.round(s.amount * rate * 100) / 100,
    conversionRate: rate,
    paymentMode: s.mode,
    utr,
    category: s.category,
    transactionStatus: s.txStatus,
    reviewStatus: s.reviewStatus,
    webhookStatus: s.webhookStatus,
    userStatus: user.kycStatus === 'Flagged' ? 'Flagged' : user.kycStatus === 'Verified' ? 'Verified' : 'Active',
    inventoryDetails: s.inventory,
    beneficiaryAccount: s.beneficiary,
    cryptoNetwork: s.mode.startsWith('Crypto') ? 'TRON (TRC20)' : undefined,
    cryptoAddress: s.mode.startsWith('Crypto') ? s.beneficiary || 'TX8mP3k9W2dB7sL4vQ2L' : undefined,
    remarks: s.remarks,
    createdAt: created,
    updatedAt: updated,
  };
});
