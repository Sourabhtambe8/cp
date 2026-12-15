import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Bitcoin,
  Building2,
  CheckCircle2,
  FileUp,
  Landmark,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge, statusTone } from '../common/Badge';
import { Button } from '../common/Button';
import { CopyButton } from '../common/CopyButton';
import { CurrencyCode, PaymentMode, Transaction, TransactionType, UserType } from '../../types';
import { formatCompactCurrency, formatCurrency, formatDateTime } from '../../utils/formatters';

interface SelfKioskViewProps {
  type: TransactionType;
  currency: CurrencyCode;
  onChangeParams: (nextType: TransactionType, nextCurrency: CurrencyCode) => void;
  onBackToLive: () => void;
  onInspectTransaction: (tx: Transaction) => void;
}

const INR_PRESETS = [500, 1000, 5000, 10000, 25000];
const FX_PRESETS = [50, 100, 250, 500, 1000];

export const SelfKioskView: React.FC<SelfKioskViewProps> = ({
  type,
  currency,
  onChangeParams,
  onBackToLive,
  onInspectTransaction,
}) => {
  const { portals, users, currencies, inventory, transactions, metrics, createTransaction, pushToast } =
    usePartner();
  const navigate = useNavigate();

  const [step, setStep] = useState<'entry' | 'confirm' | 'result'>('entry');
  const [portalId, setPortalId] = useState<string>(portals[0]?.id ?? 'portal-1');
  const [userType, setUserType] = useState<UserType>('Existing User');
  const [userId, setUserId] = useState<string>(users[0]?.userId ?? 'USR-4821');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');

  const [paymentMode, setPaymentMode] = useState<PaymentMode>(currency === 'USDT' ? 'Crypto TRC20' : 'UPI');
  const [amount, setAmount] = useState<string>(currency === 'USDT' ? '100' : '5000');
  const [utr, setUtr] = useState<string>(() => String(Math.floor(631800000000 + Math.random() * 99999999)));
  const [payerUpi, setPayerUpi] = useState('customer.pay@okaxis');
  const [beneficiaryName, setBeneficiaryName] = useState('Aarav Kulkarni');
  const [beneficiaryUpi, setBeneficiaryUpi] = useState('aarav.k@okhdfcbank');
  const [beneficiaryAcc, setBeneficiaryAcc] = useState('50200044192811');
  const [beneficiaryIfsc, setBeneficiaryIfsc] = useState('HDFC0001204');
  const [beneficiaryVerified, setBeneficiaryVerified] = useState(false);

  const [cryptoNetwork, setCryptoNetwork] = useState<'TRON (TRC20)' | 'Ethereum (ERC20)' | 'BNB Smart Chain (BEP20)'>(
    'TRON (TRC20)'
  );
  const [cryptoAddress, setCryptoAddress] = useState('TX8mP3k9W2dB7sL4vQ2L');
  const [proofFileName, setProofFileName] = useState('');
  const [remarks, setRemarks] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdTx, setCreatedTx] = useState<Transaction | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);

  const selectedCurrency = useMemo(
    () => currencies.find((c) => c.currency === currency) ?? currencies[0],
    [currencies, currency]
  );

  const selectedPortal = useMemo(
    () => portals.find((p) => p.id === portalId) ?? portals[0],
    [portalId, portals]
  );

  const selectedUser = useMemo(
    () => users.find((u) => u.userId === userId) ?? null,
    [userId, users]
  );

  useEffect(() => {
    const modes = selectedCurrency.supportedModes;
    if (!modes.includes(paymentMode)) {
      setPaymentMode(modes[0] ?? 'UPI');
    }
    setAmount(currency === 'USDT' ? '100' : currency === 'AED' ? '250' : '5000');
    setErrors({});
    setStep('entry');
  }, [currency, type, selectedCurrency.supportedModes]);

  const assignedInventory = useMemo(() => {
    return (
      inventory.find((inv) => inv.currency === currency && inv.mode === paymentMode && inv.status === 'Active') ??
      inventory.find((inv) => inv.currency === currency && inv.status === 'Active') ??
      inventory[0]
    );
  }, [currency, inventory, paymentMode]);

  const recentKioskTxs = useMemo(
    () => transactions.filter((t) => t.category === 'Manual').slice(0, 5),
    [transactions]
  );

  const numericAmount = Number(amount) || 0;
  const feePct = type === 'PAYIN' ? selectedCurrency.payinFeePct : selectedCurrency.payoutFeePct;
  const estFee = Math.round(((numericAmount * feePct) / 100) * 100) / 100;
  const netAmount = type === 'PAYIN' ? Math.max(0, numericAmount - estFee) : numericAmount + estFee;
  const convertedInr = Math.round(numericAmount * selectedCurrency.exchangeRateToInr * 100) / 100;

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    const minReq = Math.max(selectedPortal?.minTransactionAmount ?? 50, selectedCurrency.minAmount);
    const maxAllowed = selectedCurrency.maxAmount;

    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      next.amount = 'Enter a valid positive amount.';
    } else if (numericAmount < minReq) {
      next.amount = `Minimum amount for ${selectedPortal?.name} (${currency}) is ${minReq}.`;
    } else if (numericAmount > maxAllowed) {
      next.amount = `Maximum single transaction limit is ${maxAllowed} ${currency}.`;
    }

    if (userType === 'Existing User' && !userId.trim()) {
      next.userId = 'Select an existing User ID.';
    }
    if (userType === 'New User') {
      if (!userId.trim()) next.userId = 'Assign a User ID.';
      if (!newUserName.trim()) next.newUserName = 'Customer full name is required.';
    }

    if (type === 'PAYIN') {
      if (!utr.trim() || utr.trim().length < 6) {
        next.utr = 'Enter a valid UTR / Transaction Reference (min 6 characters).';
      }
      if (paymentMode === 'UPI' && !payerUpi.trim()) {
        next.payerUpi = 'Enter the payer UPI handle.';
      }
    } else {
      if (paymentMode === 'UPI' && !beneficiaryUpi.trim()) {
        next.beneficiaryUpi = 'Beneficiary UPI VPA is required.';
      }
      if (['IMPS', 'NEFT', 'RTGS', 'Bank Transfer', 'AANI'].includes(paymentMode)) {
        if (!beneficiaryName.trim()) next.beneficiaryName = 'Beneficiary account holder name is required.';
        if (!beneficiaryAcc.trim()) next.beneficiaryAcc = 'Account number is required.';
        if (!beneficiaryIfsc.trim()) next.beneficiaryIfsc = 'IFSC / routing code is required.';
      }
      if (paymentMode.startsWith('Crypto') && !cryptoAddress.trim()) {
        next.cryptoAddress = 'Destination crypto wallet address is required.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleContinueToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      pushToast({
        type: 'error',
        title: 'Validation Required',
        description: 'Please fix the highlighted Self Kiosk fields.',
      });
      return;
    }
    setStep('confirm');
  };

  const handleConfirmSubmit = () => {
    if (simulateError) {
      setResultError(
        `Self Kiosk ${type} rejected by gateway simulator (ERR-MOCK-422): Duplicate UTR or rail timeout.`
      );
      setStep('result');
      pushToast({ type: 'error', title: 'Kiosk Submission Failed', description: 'Simulated error state triggered.' });
      return;
    }

    const tx = createTransaction({
      type,
      portalId,
      userId: userId.trim(),
      userType,
      amount: numericAmount,
      currency,
      paymentMode,
      utr: utr.trim() || `SK-${Date.now().toString().slice(-8)}`,
      category: 'Manual',
      beneficiaryAccount:
        type === 'PAYOUT'
          ? paymentMode === 'UPI'
            ? beneficiaryUpi
            : paymentMode.startsWith('Crypto')
            ? cryptoAddress
            : `${beneficiaryIfsc} • ****${beneficiaryAcc.slice(-4)}`
          : undefined,
      cryptoNetwork: paymentMode.startsWith('Crypto') ? cryptoNetwork : undefined,
      cryptoAddress: paymentMode.startsWith('Crypto') ? cryptoAddress : undefined,
      remarks:
        remarks.trim() ||
        `Self Kiosk ${type} (${userType}${proofFileName ? ` · Proof: ${proofFileName}` : ''})`,
      initialStatus: 'Pending',
    });

    setCreatedTx(tx);
    setResultError(null);
    setStep('result');
    pushToast({
      type: 'success',
      title: `Self Kiosk ${type === 'PAYIN' ? 'Pay-In' : 'Pay-Out'} Created`,
      description: `${tx.displayId} queued in Live Status.`,
    });
  };

  const handleResetForAnother = () => {
    setStep('entry');
    setCreatedTx(null);
    setResultError(null);
    setUtr(String(Math.floor(631800000000 + Math.random() * 99999999)));
    setProofFileName('');
    setRemarks('');
    setBeneficiaryVerified(false);
  };

  const presets = currency === 'INR' ? INR_PRESETS : FX_PRESETS;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Self Kiosk Sub-Header */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLive}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-hover)] inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Live Status
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-[var(--color-text-main)]">
                Self Kiosk — {type === 'PAYIN' ? 'Manual Pay-In' : 'Manual Pay-Out'}
              </h2>
              <Badge tone={type === 'PAYIN' ? 'success' : 'danger'}>{currency}</Badge>
            </div>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Create, verify, and submit manual {type === 'PAYIN' ? 'collection' : 'disbursement'} entries locally.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Direction Segmented Control */}
          <div className="inline-flex rounded-xl border border-[var(--color-border)] p-1 bg-[var(--color-bg-surface)]">
            <button
              type="button"
              onClick={() => onChangeParams('PAYIN', currency)}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                type === 'PAYIN'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" /> Pay In
            </button>
            <button
              type="button"
              onClick={() => onChangeParams('PAYOUT', currency)}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                type === 'PAYOUT'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" /> Pay Out
            </button>
          </div>

          {/* Currency Switcher */}
          <select
            aria-label="Self Kiosk Currency"
            value={currency}
            onChange={(e) => onChangeParams(type, e.target.value as CurrencyCode)}
            className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-bold"
          >
            {currencies
              .filter((c) => c.enabled)
              .map((c) => (
                <option key={c.id} value={c.currency}>
                  {c.currency} ({c.symbol})
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl px-4 py-3 flex flex-wrap items-center gap-2 text-[12px]">
        {[
          { id: 'entry', label: '1. Portal, User & Payment Details' },
          { id: 'confirm', label: '2. Review & Confirm' },
          { id: 'result', label: '3. Kiosk Receipt' },
        ].map((s, idx) => (
          <React.Fragment key={s.id}>
            <span
              className={`px-3 py-1 rounded-full font-bold ${
                step === s.id
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[var(--color-bg-surface)] text-[var(--color-text-muted)]'
              }`}
            >
              {s.label}
            </span>
            {idx < 2 && <span className="text-[var(--color-text-muted)]">›</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
          {step === 'entry' && (
            <form onSubmit={handleContinueToConfirm} className="flex flex-col gap-5">
              {/* Step 1: Portal & User Flow */}
              <div>
                <h3 className="text-[13.5px] font-bold mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#1d4ed8]" />
                  Portal &amp; User Selection
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">Portal</label>
                    <select
                      value={portalId}
                      onChange={(e) => setPortalId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                    >
                      {portals.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.mode} · Min {p.currency} {p.minTransactionAmount})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">User Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Existing User', 'New User'] as const).map((ut) => (
                        <button
                          key={ut}
                          type="button"
                          onClick={() => {
                            setUserType(ut);
                            if (ut === 'New User') {
                              setUserId(`USR-${Math.floor(8000 + Math.random() * 1999)}`);
                            } else {
                              setUserId(users[0]?.userId ?? 'USR-4821');
                            }
                          }}
                          className={`h-10 rounded-xl border text-[12.5px] font-bold transition-colors ${
                            userType === ut
                              ? 'bg-indigo-50 border-[#1d4ed8] text-[#1d4ed8] dark:bg-indigo-950/40 dark:text-indigo-300'
                              : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
                          }`}
                        >
                          {ut}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {userType === 'Existing User' ? (
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-[12px] font-semibold mb-1.5">Select User ID</label>
                      <select
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                      >
                        {users.map((u) => (
                          <option key={u.userId} value={u.userId}>
                            {u.userId} — {u.fullName} ({u.kycStatus})
                          </option>
                        ))}
                      </select>
                      {errors.userId && <p className="text-[11px] text-rose-500 mt-1">{errors.userId}</p>}
                    </div>

                    {selectedUser && (
                      <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[12px] flex items-center justify-between mt-4 md:mt-5">
                        <div>
                          <div className="font-bold">{selectedUser.fullName}</div>
                          <div className="text-[11px] text-[var(--color-text-muted)]">
                            {selectedUser.city} · {selectedUser.portalName}
                          </div>
                        </div>
                        <Badge tone={statusTone(selectedUser.kycStatus)}>{selectedUser.kycStatus}</Badge>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Assign User ID *</label>
                      <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                      />
                      {errors.userId && <p className="text-[11px] text-rose-500 mt-1">{errors.userId}</p>}
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Customer Full Name *</label>
                      <input
                        type="text"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="e.g. Rohan Deshmukh"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                      />
                      {errors.newUserName && <p className="text-[11px] text-rose-500 mt-1">{errors.newUserName}</p>}
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold mb-1">Phone / Email</label>
                      <input
                        type="text"
                        value={newUserPhone || newUserEmail}
                        onChange={(e) => {
                          setNewUserPhone(e.target.value);
                          setNewUserEmail(e.target.value);
                        }}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Amount & Payment Mode */}
              <div className="pt-4 border-t border-[var(--color-border)]">
                <h3 className="text-[13.5px] font-bold mb-3">Amount &amp; Payment Method</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">
                      Transaction Amount ({currency}) *
                    </label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[16px] font-extrabold tabular-nums"
                    />
                    {errors.amount && <p className="text-[11px] text-rose-500 mt-1">{errors.amount}</p>}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {presets.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setAmount(String(p))}
                          className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-hover)] text-[11.5px] font-bold tabular-nums"
                        >
                          {selectedCurrency.symbol}
                          {p.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold mb-1.5">Payment Mode</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedCurrency.supportedModes.map((mode) => {
                        const active = paymentMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setPaymentMode(mode)}
                            className={`px-3 py-2 rounded-xl border text-[12px] font-bold transition-colors ${
                              active
                                ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                                : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] text-[var(--color-text-body)] hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {mode}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Rail Details */}
              <div className="pt-4 border-t border-[var(--color-border)]">
                <h3 className="text-[13.5px] font-bold mb-3">
                  {type === 'PAYIN' ? 'Collection Rail & UTR Verification' : 'Beneficiary Disbursement Details'}
                </h3>

                {type === 'PAYIN' ? (
                  <div className="flex flex-col gap-4">
                    {/* Assigned Merchant Collection Target */}
                    <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          {paymentMode === 'UPI' ? (
                            <Smartphone className="w-5 h-5" />
                          ) : paymentMode.startsWith('Crypto') ? (
                            <Bitcoin className="w-5 h-5" />
                          ) : (
                            <Landmark className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                            Assigned Inventory Collection Account ({assignedInventory.inventoryCode})
                          </div>
                          <div className="text-[13.5px] font-extrabold mt-0.5">
                            {assignedInventory.bankOrProvider} — {assignedInventory.accountLabel}
                          </div>
                          <div className="text-[12px] font-mono text-[var(--color-text-body)] flex items-center gap-2 mt-0.5">
                            <span>{assignedInventory.upiIdOrAccount}</span>
                            <CopyButton value={assignedInventory.upiIdOrAccount} />
                          </div>
                        </div>
                      </div>
                      <Badge tone="success">Active Pool</Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {paymentMode === 'UPI' && (
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Payer UPI Handle *</label>
                          <input
                            type="text"
                            value={payerUpi}
                            onChange={(e) => setPayerUpi(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                          />
                          {errors.payerUpi && <p className="text-[11px] text-rose-500 mt-1">{errors.payerUpi}</p>}
                        </div>
                      )}

                      {paymentMode.startsWith('Crypto') && (
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Crypto Network</label>
                          <select
                            value={cryptoNetwork}
                            onChange={(e) => setCryptoNetwork(e.target.value as typeof cryptoNetwork)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                          >
                            <option value="TRON (TRC20)">TRON (TRC20)</option>
                            <option value="Ethereum (ERC20)">Ethereum (ERC20)</option>
                            <option value="BNB Smart Chain (BEP20)">BNB Smart Chain (BEP20)</option>
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="block text-[12px] font-semibold mb-1">
                          {paymentMode.startsWith('Crypto') ? 'TxHash / Reference *' : 'UTR / Bank Reference Number *'}
                        </label>
                        <input
                          type="text"
                          value={utr}
                          onChange={(e) => setUtr(e.target.value)}
                          placeholder="12-digit UTR or TxHash"
                          className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                        />
                        {errors.utr && <p className="text-[11px] text-rose-500 mt-1">{errors.utr}</p>}
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold mb-1">Payment Receipt (Optional)</label>
                        <label className="h-10 px-3 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between cursor-pointer text-[12px] text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]">
                          <span className="inline-flex items-center gap-2 truncate">
                            <FileUp className="w-4 h-4 text-[#1d4ed8]" />
                            {proofFileName || 'Attach screenshot / PDF proof'}
                          </span>
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => setProofFileName(e.target.files?.[0]?.name || 'payment-proof.png')}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Pay Out Details */
                  <div className="flex flex-col gap-4">
                    {paymentMode === 'UPI' && (
                      <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Beneficiary UPI VPA *</label>
                          <input
                            type="text"
                            value={beneficiaryUpi}
                            onChange={(e) => {
                              setBeneficiaryUpi(e.target.value);
                              setBeneficiaryVerified(false);
                            }}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                          />
                          {errors.beneficiaryUpi && (
                            <p className="text-[11px] text-rose-500 mt-1">{errors.beneficiaryUpi}</p>
                          )}
                        </div>
                        <div className="flex items-end gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                              setBeneficiaryVerified(true);
                              pushToast({
                                type: 'success',
                                title: 'UPI VPA Verified',
                                description: `${beneficiaryUpi} belongs to ${selectedUser?.fullName || beneficiaryName}.`,
                              });
                            }}
                          >
                            {beneficiaryVerified ? '✓ VPA Verified' : 'Verify UPI VPA'}
                          </Button>
                        </div>
                      </div>
                    )}

                    {['IMPS', 'NEFT', 'RTGS', 'Bank Transfer', 'AANI'].includes(paymentMode) && (
                      <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Account Holder Name *</label>
                          <input
                            type="text"
                            value={beneficiaryName}
                            onChange={(e) => setBeneficiaryName(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                          />
                          {errors.beneficiaryName && (
                            <p className="text-[11px] text-rose-500 mt-1">{errors.beneficiaryName}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Account Number *</label>
                          <input
                            type="text"
                            value={beneficiaryAcc}
                            onChange={(e) => setBeneficiaryAcc(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                          />
                          {errors.beneficiaryAcc && (
                            <p className="text-[11px] text-rose-500 mt-1">{errors.beneficiaryAcc}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">IFSC / Routing Code *</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={beneficiaryIfsc}
                              onChange={(e) => setBeneficiaryIfsc(e.target.value)}
                              className="flex-1 h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setBeneficiaryVerified(true);
                                pushToast({ type: 'success', title: 'Penny-Drop Verified', description: `${beneficiaryName} confirmed.` });
                              }}
                            >
                              {beneficiaryVerified ? '✓' : 'Verify'}
                            </Button>
                          </div>
                          {errors.beneficiaryIfsc && (
                            <p className="text-[11px] text-rose-500 mt-1">{errors.beneficiaryIfsc}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {paymentMode.startsWith('Crypto') && (
                      <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Crypto Network</label>
                          <select
                            value={cryptoNetwork}
                            onChange={(e) => setCryptoNetwork(e.target.value as typeof cryptoNetwork)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                          >
                            <option value="TRON (TRC20)">TRON (TRC20) — ~1 USDT fee</option>
                            <option value="Ethereum (ERC20)">Ethereum (ERC20) — ~4 USDT fee</option>
                            <option value="BNB Smart Chain (BEP20)">BNB Smart Chain (BEP20)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold mb-1">Destination Wallet Address *</label>
                          <input
                            type="text"
                            value={cryptoAddress}
                            onChange={(e) => setCryptoAddress(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                          />
                          {errors.cryptoAddress && (
                            <p className="text-[11px] text-rose-500 mt-1">{errors.cryptoAddress}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <label className="block text-[12px] font-semibold mb-1">Remarks (Optional)</label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Add internal reconciliation note..."
                      className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-[12px] text-[var(--color-text-muted)] pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateError}
                      onChange={(e) => setSimulateError(e.target.checked)}
                    />
                    Simulate gateway error
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-end gap-2.5">
                <Button type="button" variant="secondary" onClick={onBackToLive}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Review &amp; Confirm {type === 'PAYIN' ? 'Pay-In' : 'Pay-Out'} →
                </Button>
              </div>
            </form>
          )}

          {step === 'confirm' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold">Confirm Self Kiosk {type === 'PAYIN' ? 'Pay-In' : 'Pay-Out'}</h3>
                <Badge tone={type === 'PAYIN' ? 'success' : 'danger'}>{type}</Badge>
              </div>

              <div className="p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Portal</div>
                  <div className="font-bold">{selectedPortal?.name}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Customer</div>
                  <div className="font-bold">
                    {userId} ({userType})
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Payment Rail</div>
                  <div className="font-bold">
                    {paymentMode} {paymentMode.startsWith('Crypto') ? `· ${cryptoNetwork}` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">UTR / Reference</div>
                  <div className="font-mono font-bold">{utr}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Gross Amount</div>
                  <div className="text-[18px] font-extrabold tabular-nums">
                    {formatCompactCurrency(numericAmount, currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Net Settlement (After {feePct}% Fee)</div>
                  <div className="text-[18px] font-extrabold text-[#1d4ed8] tabular-nums">
                    {formatCompactCurrency(netAmount, currency)}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 flex items-center gap-2.5 text-[12px] text-teal-800 dark:text-teal-200">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Local sandbox execution: submitting records a Pending transaction inside your local CP state.</span>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-[var(--color-border)]">
                <Button variant="secondary" onClick={() => setStep('entry')}>
                  ← Back to Edit
                </Button>
                <Button variant={type === 'PAYIN' ? 'success' : 'primary'} onClick={handleConfirmSubmit}>
                  Submit {type === 'PAYIN' ? 'Pay-In' : 'Pay-Out'}
                </Button>
              </div>
            </div>
          )}

          {step === 'result' && (
            <div className="py-6 text-center flex flex-col items-center gap-3">
              {resultError ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-[17px] font-bold text-rose-700">Self Kiosk Submission Failed</h3>
                  <p className="text-[13px] text-[var(--color-text-muted)] max-w-md">{resultError}</p>
                </>
              ) : (
                createdTx && (
                  <>
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-[17px] font-bold">
                      Self Kiosk {createdTx.type === 'PAYIN' ? 'Pay-In' : 'Pay-Out'} Queued!
                    </h3>
                    <p className="text-[12.5px] text-[var(--color-text-muted)] max-w-md">
                      Transaction <strong>{createdTx.displayId}</strong> is now live in Pending {createdTx.type === 'PAYIN' ? 'Pay-Ins' : 'Payouts'} and Funds Report.
                    </p>
                    <div className="w-full max-w-md p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-left flex flex-col gap-2 text-[12.5px]">
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-muted)]">Display ID</span>
                        <span className="font-bold flex items-center gap-2">
                          {createdTx.displayId} <CopyButton value={createdTx.displayId} />
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-muted)]">UTR / Reference</span>
                        <span className="font-mono flex items-center gap-2">
                          {createdTx.utr} <CopyButton value={createdTx.utr} />
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-muted)]">Amount</span>
                        <span className="font-extrabold">
                          {formatCompactCurrency(createdTx.amount, createdTx.currency)}
                        </span>
                      </div>
                    </div>
                  </>
                )
              )}

              <div className="flex flex-wrap justify-center gap-2.5 mt-3">
                <Button variant="secondary" onClick={handleResetForAnother}>
                  Create Another Entry
                </Button>
                <Button variant="secondary" onClick={() => navigate('/commerce-partner/reports/fund')}>
                  Open Funds Report
                </Button>
                <Button variant="primary" onClick={onBackToLive}>
                  Back to Live Status
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary & Recent Self Kiosk Entries */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 font-bold text-[14px]">
              <Sparkles className="w-4 h-4 text-[#1d4ed8]" />
              <h3>Live Kiosk Calculator</h3>
            </div>
            <div className="text-[12.5px] flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Gross Amount</span>
                <span className="font-bold tabular-nums">{formatCompactCurrency(numericAmount, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">INR Equivalent ({selectedCurrency.exchangeRateToInr}x)</span>
                <span className="font-semibold tabular-nums">₹{convertedInr.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Channel Fee ({feePct}%)</span>
                <span className="font-semibold tabular-nums">{formatCompactCurrency(estFee, currency)}</span>
              </div>
              <div className="pt-2 border-t border-[var(--color-border)] flex justify-between">
                <span className="font-bold">Net Settlement</span>
                <span className="font-extrabold text-[#1d4ed8] tabular-nums">
                  {formatCompactCurrency(netAmount, currency)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[11.5px] mt-1">
                <span className="inline-flex items-center gap-1.5 text-[var(--color-text-muted)]">
                  <Building2 className="w-3.5 h-3.5" /> Partner Balance
                </span>
                <span className="font-bold">{formatCurrency(metrics.balance, 'INR')}</span>
              </div>
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-4">
            <h3 className="text-[13px] font-bold mb-2.5">Recent Manual Kiosk Entries</h3>
            <div className="flex flex-col gap-2">
              {recentKioskTxs.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onInspectTransaction(tx)}
                  className="p-2.5 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-left transition-colors"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-[#1d4ed8]">{tx.displayId}</span>
                    <span className="font-extrabold tabular-nums">
                      {formatCompactCurrency(tx.amount, tx.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--color-text-muted)] mt-0.5">
                    <span>
                      {tx.portalName} · {tx.paymentMode}
                    </span>
                    <Badge tone={statusTone(tx.reviewStatus)}>{tx.reviewStatus}</Badge>
                  </div>
                  <div className="text-[10.5px] text-[var(--color-text-muted)] mt-0.5">
                    {formatDateTime(tx.createdAt)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
