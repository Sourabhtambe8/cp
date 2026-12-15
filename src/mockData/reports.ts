import { BalanceLedgerEntry, CurrencyCode, InventoryRecord, PaymentMode } from '../types';

interface RawLedgerSpec {
  type: BalanceLedgerEntry['transactionType'];
  amountType: 'Credit' | 'Debit';
  portal: string;
  currency: CurrencyCode;
  method: PaymentMode;
  amount: number;
  ref: string;
  remarks: string;
  date: string;
}

const RAW_LEDGER_SPECS: RawLedgerSpec[] = [
  { type: 'Manual Adjustment', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'IMPS', amount: 25000, ref: 'BR-2026-4410', remarks: 'Initial partner liquidity float', date: '2026-11-28T09:00:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Orbit Services', currency: 'INR', method: 'Crypto TRC20', amount: 15210, ref: 'LP-IN-88404', remarks: '180 USDT converted at 84.5x', date: '2026-12-09T14:20:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Prime Connect', currency: 'INR', method: 'Bank Transfer', amount: 12000, ref: 'LP-IN-88411', remarks: 'Manual bank deposit approved', date: '2026-12-10T10:15:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Orbit Services', currency: 'INR', method: 'Crypto TRC20', amount: 9295, ref: 'LP-OUT-88420', remarks: '110 USDT payout settled', date: '2026-12-10T12:10:00Z' },
  { type: 'Royalty Credit', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'UPI', amount: 950, ref: 'ROY-2026-1210', remarks: 'Weekly partner royalty payout', date: '2026-12-10T18:00:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'NEFT', amount: 31500, ref: 'LP-IN-88409', remarks: 'NEFT credit reconciled', date: '2026-12-11T08:40:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Vertex Pay', currency: 'INR', method: 'IMPS', amount: 11000, ref: 'LP-OUT-88418', remarks: 'IMPS beneficiary payout', date: '2026-12-11T10:15:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Vertex Pay', currency: 'INR', method: 'IMPS', amount: 19200, ref: 'LP-IN-88407', remarks: 'Settled via ICICI Nodal Pool', date: '2026-12-11T14:30:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Prime Connect', currency: 'INR', method: 'RTGS', amount: 28900, ref: 'LP-OUT-88416', remarks: 'High-value merchant settlement', date: '2026-12-11T19:00:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Bluewave Solutions', currency: 'INR', method: 'UPI', amount: 6800, ref: 'LP-IN-88406', remarks: 'UPI intent settled', date: '2026-12-12T00:05:00Z' },
  { type: 'Royalty Credit', amountType: 'Credit', portal: 'Prime Connect', currency: 'INR', method: 'IMPS', amount: 1240, ref: 'ROY-2026-1211', remarks: 'Tier-1 volume commission bonus', date: '2026-12-12T03:00:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Prime Connect', currency: 'INR', method: 'RTGS', amount: 42000, ref: 'LP-IN-88405', remarks: 'Corporate treasury settlement', date: '2026-12-12T05:10:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Zenith Digital', currency: 'INR', method: 'NEFT', amount: 19800, ref: 'LP-OUT-88415', remarks: 'NEFT disbursement completed', date: '2026-12-12T06:20:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Zenith Digital', currency: 'INR', method: 'UPI', amount: 10500, ref: 'LP-IN-88403', remarks: 'Auto-approved via QR collect', date: '2026-12-12T14:10:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Nova Commerce', currency: 'INR', method: 'UPI', amount: 6500, ref: 'LP-OUT-88414', remarks: 'Beneficiary UPI credited', date: '2026-12-12T15:30:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Nova Commerce', currency: 'INR', method: 'IMPS', amount: 15000, ref: 'LP-IN-88402', remarks: 'IMPS manual approval credited', date: '2026-12-12T18:05:00Z' },
  { type: 'Payout Debit', amountType: 'Debit', portal: 'Alpha Payments', currency: 'INR', method: 'IMPS', amount: 12400, ref: 'LP-OUT-88413', remarks: 'Instant IMPS payout settled', date: '2026-12-12T20:15:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'UPI', amount: 25000, ref: 'LP-IN-88401', remarks: 'Instant UPI settlement verified', date: '2026-12-12T22:20:00Z' },
  { type: 'Royalty Credit', amountType: 'Credit', portal: 'Zenith Digital', currency: 'INR', method: 'UPI', amount: 895, ref: 'ROY-2026-1212', remarks: 'Portal referral royalty credit', date: '2026-12-13T08:00:00Z' },
  { type: 'Settlement', amountType: 'Debit', portal: 'Nova Commerce', currency: 'INR', method: 'NEFT', amount: 5000, ref: 'SET-2026-1213', remarks: 'Partner T+1 bank settlement draw', date: '2026-12-13T11:30:00Z' },
  { type: 'Payin Credit', amountType: 'Credit', portal: 'Stellar Commerce', currency: 'INR', method: 'UPI', amount: 4200, ref: 'LP-IN-88421', remarks: 'UPI QR settlement credited', date: '2026-12-13T15:40:00Z' },
  { type: 'Royalty Credit', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'UPI', amount: 1540, ref: 'ROY-2026-1213', remarks: 'Daily partner royalty share', date: '2026-12-13T19:00:00Z' },
  { type: 'Settlement', amountType: 'Credit', portal: 'Alpha Payments', currency: 'INR', method: 'IMPS', amount: 5000, ref: 'SET-ADJ-1214', remarks: 'Reversed hold settlement credit', date: '2026-12-14T08:30:00Z' },
  { type: 'Royalty Credit', amountType: 'Credit', portal: 'Vertex Pay', currency: 'INR', method: 'IMPS', amount: 800, ref: 'ROY-2026-1214', remarks: 'Milestone cashback bonus', date: '2026-12-14T10:45:00Z' },
];

// Build chronologically with exact running opening -> closing balances, then display newest-first
const chronological: BalanceLedgerEntry[] = [];
let running = 0;
RAW_LEDGER_SPECS.forEach((spec, idx) => {
  const opening = running;
  const credit = spec.amountType === 'Credit' ? spec.amount : 0;
  const debit = spec.amountType === 'Debit' ? spec.amount : 0;
  const closing = opening + credit - debit;
  running = closing;
  chronological.push({
    id: `led-${idx + 1}`,
    srNo: idx + 1,
    transactionDate: spec.date,
    transactionType: spec.type,
    amountType: spec.amountType,
    portalName: spec.portal,
    currency: spec.currency,
    paymentMethod: spec.method,
    opening,
    credit,
    debit,
    closing,
    referenceId: spec.ref,
    remarks: spec.remarks,
  });
});

export const MOCK_LEDGER: BalanceLedgerEntry[] = [...chronological].reverse().map((row, idx) => ({
  ...row,
  srNo: idx + 1,
}));

export const MOCK_INVENTORY: InventoryRecord[] = [
  {
    id: 'inv-1',
    inventoryCode: 'INV-UPI-01',
    bankOrProvider: 'HDFC Bank',
    accountLabel: 'Primary UPI Collect',
    upiIdOrAccount: 'alpha.merch1@hdfcbank',
    mode: 'UPI',
    currency: 'INR',
    portalName: 'Alpha Payments',
    dailyLimit: 200000,
    usedToday: 78500,
    availableLimit: 121500,
    status: 'Active',
    lastUsedAt: '2026-12-14T11:15:00Z',
  },
  {
    id: 'inv-2',
    inventoryCode: 'INV-BNK-02',
    bankOrProvider: 'ICICI Bank',
    accountLabel: 'Nodal IMPS/NEFT Pool',
    upiIdOrAccount: 'ICIC0000841 • 004105009082',
    mode: 'IMPS',
    currency: 'INR',
    portalName: 'Nova Commerce',
    dailyLimit: 500000,
    usedToday: 164000,
    availableLimit: 336000,
    status: 'Active',
    lastUsedAt: '2026-12-14T10:30:00Z',
  },
  {
    id: 'inv-3',
    inventoryCode: 'INV-CRP-03',
    bankOrProvider: 'TRON Treasury',
    accountLabel: 'USDT TRC20 Hot Wallet',
    upiIdOrAccount: 'TX8mP3k9W2dB7...9vQ2L',
    mode: 'Crypto TRC20',
    currency: 'USDT',
    portalName: 'Orbit Services',
    dailyLimit: 25000,
    usedToday: 4820,
    availableLimit: 20180,
    status: 'Active',
    lastUsedAt: '2026-12-14T08:15:00Z',
  },
  {
    id: 'inv-4',
    inventoryCode: 'INV-UPI-04',
    bankOrProvider: 'Axis Bank',
    accountLabel: 'Backup QR Pool',
    upiIdOrAccount: 'zenith.qr2@axisbank',
    mode: 'UPI',
    currency: 'INR',
    portalName: 'Zenith Digital',
    dailyLimit: 150000,
    usedToday: 129500,
    availableLimit: 20500,
    status: 'Cooling',
    lastUsedAt: '2026-12-14T09:20:00Z',
  },
  {
    id: 'inv-5',
    inventoryCode: 'INV-RTG-05',
    bankOrProvider: 'Kotak Mahindra Bank',
    accountLabel: 'Corporate RTGS/NEFT Pool',
    upiIdOrAccount: 'KKBK0000958 • 891120004412',
    mode: 'RTGS',
    currency: 'INR',
    portalName: 'Prime Connect',
    dailyLimit: 1000000,
    usedToday: 312000,
    availableLimit: 688000,
    status: 'Active',
    lastUsedAt: '2026-12-14T07:50:00Z',
  },
  {
    id: 'inv-6',
    inventoryCode: 'INV-UPI-06',
    bankOrProvider: 'State Bank of India',
    accountLabel: 'Bluewave UPI Express',
    upiIdOrAccount: 'bluewave.pay@sbi',
    mode: 'UPI',
    currency: 'INR',
    portalName: 'Bluewave Solutions',
    dailyLimit: 120000,
    usedToday: 44800,
    availableLimit: 75200,
    status: 'Active',
    lastUsedAt: '2026-12-14T06:40:00Z',
  },
  {
    id: 'inv-7',
    inventoryCode: 'INV-AAN-07',
    bankOrProvider: 'Emirates NBD',
    accountLabel: 'AED AANI Settlement',
    upiIdOrAccount: 'AE44026000101449201',
    mode: 'AANI',
    currency: 'AED',
    portalName: 'Apex Global',
    dailyLimit: 80000,
    usedToday: 12400,
    availableLimit: 67600,
    status: 'Active',
    lastUsedAt: '2026-12-13T21:10:00Z',
  },
  {
    id: 'inv-8',
    inventoryCode: 'INV-IMP-08',
    bankOrProvider: 'IndusInd Bank',
    accountLabel: 'Vertex Instant IMPS',
    upiIdOrAccount: 'INDB0000112 • 201004481920',
    mode: 'IMPS',
    currency: 'INR',
    portalName: 'Vertex Pay',
    dailyLimit: 300000,
    usedToday: 96000,
    availableLimit: 204000,
    status: 'Active',
    lastUsedAt: '2026-12-14T05:25:00Z',
  },
  {
    id: 'inv-9',
    inventoryCode: 'INV-UPI-09',
    bankOrProvider: 'Yes Bank',
    accountLabel: 'Stellar QR Collect #3',
    upiIdOrAccount: 'stellar.qr3@yesbank',
    mode: 'UPI',
    currency: 'INR',
    portalName: 'Stellar Commerce',
    dailyLimit: 100000,
    usedToday: 100000,
    availableLimit: 0,
    status: 'Exhausted',
    lastUsedAt: '2026-12-13T18:45:00Z',
  },
  {
    id: 'inv-10',
    inventoryCode: 'INV-CRP-10',
    bankOrProvider: 'Ethereum Custody',
    accountLabel: 'ERC20 Reserve Wallet',
    upiIdOrAccount: '0x71C...89E4A',
    mode: 'Crypto ERC20',
    currency: 'USDT',
    portalName: 'Orbit Services',
    dailyLimit: 40000,
    usedToday: 6200,
    availableLimit: 33800,
    status: 'Active',
    lastUsedAt: '2026-12-13T16:00:00Z',
  },
];
