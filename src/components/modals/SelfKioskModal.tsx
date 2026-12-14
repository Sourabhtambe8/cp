import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Bitcoin,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge, statusTone } from '../common/Badge';
import { CopyButton } from '../common/CopyButton';
import { usePartner } from '../../services/partnerStore';
import { CurrencyCode, PaymentMode, Transaction, TransactionType, UserType } from '../../types';
import { formatCompactCurrency } from '../../utils/formatters';

interface SelfKioskModalProps {
  open: boolean;
  initialType: TransactionType;
  initialCurrency?: CurrencyCode;
  onClose: () => void;
}

const EXISTING_USERS = ['USR-4821', 'USR-7730', 'USR-9124', 'USR-3319', 'USR-5510'];

export const SelfKioskModal: React.FC<SelfKioskModalProps> = ({
  open,
  initialType,
  initialCurrency = 'INR',
  onClose,
}) => {
  const { portals, currencies, createTransaction, pushToast } = usePartner();

  const [step, setStep] = useState<'form' | 'confirm' | 'result'>('form');
  const [txType, setTxType] = useState<TransactionType>(initialType);
  const [portalId, setPortalId] = useState<string>(portals[0]?.id ?? 'portal-1');
  const [userType, setUserType] = useState<UserType>('Existing User');
  const [userId, setUserId] = useState<string>('USR-4821');
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserPhone, setNewUserPhone] = useState<string>('');
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [amount, setAmount] = useState<string>('1500');
  const [utr, setUtr] = useState<string>('631899412055');
  const [upiHandle, setUpiHandle] = useState<string>('merchant.cp@okicici');
  const [bankAccount, setBankAccount] = useState<string>('HDFC0001204 • 50200044192811');
  const [cryptoNetwork, setCryptoNetwork] = useState<'TRON (TRC20)' | 'Ethereum (ERC20)' | 'BNB Smart Chain (BEP20)'>('TRON (TRC20)');
  const [cryptoAddress, setCryptoAddress] = useState<string>('TX8mP3k9W2dB7sL4vQ2L');
  const [remarks, setRemarks] = useState<string>('');
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdTx, setCreatedTx] = useState<Transaction | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setStep('form');
      setTxType(initialType);
      setCurrency(initialCurrency);
      setPaymentMode(initialCurrency === 'USDT' ? 'Crypto TRC20' : 'UPI');
      setErrors({});
      setCreatedTx(null);
      setResultError(null);
      setUtr(String(Math.floor(631800000000 + Math.random() * 99999999)));
    }
  }, [initialCurrency, initialType, open]);

  const selectedCurrencyObj = useMemo(
    () => currencies.find((c) => c.currency === currency) ?? currencies[0],
    [currencies, currency]
  );

  const selectedPortal = useMemo(
    () => portals.find((p) => p.id === portalId) ?? portals[0],
    [portalId, portals]
  );

  const handleCurrencySelect = (next: CurrencyCode) => {
    setCurrency(next);
    const found = currencies.find((c) => c.currency === next);
    if (found && found.supportedModes.length > 0) {
      setPaymentMode(found.supportedModes[0]);
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const numAmt = Number(amount);
    const minReq = Math.max(selectedPortal?.minTransactionAmount ?? 50, selectedCurrencyObj?.minAmount ?? 10);
    const maxAllowed = selectedCurrencyObj?.maxAmount ?? 200000;

    if (!amount || Number.isNaN(numAmt) || numAmt <= 0) {
      nextErrors.amount = 'Enter a valid positive amount.';
    } else if (numAmt < minReq) {
      nextErrors.amount = `Minimum amount for ${selectedPortal?.name} (${currency}) is ${minReq}.`;
    } else if (numAmt > maxAllowed) {
      nextErrors.amount = `Maximum single transaction limit is ${maxAllowed} ${currency}.`;
    }

    if (userType === 'Existing User' && !userId.trim()) {
      nextErrors.userId = 'Select or enter an existing User ID.';
    }
    if (userType === 'New User') {
      if (!userId.trim()) nextErrors.userId = 'Assign a new User ID.';
      if (!newUserName.trim()) nextErrors.newUserName = 'Customer full name is required for new users.';
    }

    if (paymentMode === 'UPI' && !upiHandle.trim()) {
      nextErrors.upiHandle = 'UPI VPA / Handle is required.';
    }
    if (['IMPS', 'NEFT', 'RTGS', 'Bank Transfer', 'AANI'].includes(paymentMode) && !bankAccount.trim()) {
      nextErrors.bankAccount = 'Bank IFSC & Account Number are required.';
    }
    if (paymentMode.startsWith('Crypto') && !cryptoAddress.trim()) {
      nextErrors.cryptoAddress = 'Destination/Source wallet address is required.';
    }
    if (txType === 'PAYIN' && !utr.trim()) {
      nextErrors.utr = 'UTR / Transaction Hash is required for manual Pay-in.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProceedConfirm = () => {
    if (!validateForm()) return;
    setStep('confirm');
  };

  const handleSubmit = () => {
    if (simulateFailure) {
      setResultError('Gateway Verification Declined (MOCK-ERR-422): Duplicate UTR or beneficiary bank timeout.');
      setStep('result');
      pushToast({ type: 'error', title: 'Transaction Failed', description: 'Simulated error state triggered.' });
      return;
    }

    const tx = createTransaction({
      type: txType,
      portalId,
      userId: userId.trim(),
      userType,
      amount: Number(amount),
      currency,
      paymentMode,
      utr: utr.trim() || `TX-${Date.now().toString().slice(-8)}`,
      category: 'Manual',
      beneficiaryAccount:
        paymentMode === 'UPI'
          ? upiHandle
          : paymentMode.startsWith('Crypto')
          ? cryptoAddress
          : bankAccount,
      cryptoNetwork: paymentMode.startsWith('Crypto') ? cryptoNetwork : undefined,
      cryptoAddress: paymentMode.startsWith('Crypto') ? cryptoAddress : undefined,
      remarks: remarks.trim() || `Self Kiosk ${txType} (${userType})`,
      initialStatus: 'Pending',
    });

    setCreatedTx(tx);
    setResultError(null);
    setStep('result');
    pushToast({
      type: 'success',
      title: `${txType === 'PAYIN' ? 'Manual Pay-In' : 'Manual Pay-Out'} Queued`,
      description: `${tx.displayId} added to Live Status.`,
    });
  };

  const feePct = txType === 'PAYIN' ? selectedCurrencyObj.payinFeePct : selectedCurrencyObj.payoutFeePct;
  const estFee = Math.round(((Number(amount) || 0) * feePct) / 100 * 100) / 100;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Self Kiosk — Manual ${txType === 'PAYIN' ? 'Pay-In' : 'Pay-Out'}`}
      subtitle="Create and verify manual partner transactions with local simulation"
      maxWidthClass="max-w-2xl"
      footer={
        step === 'form' ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleProceedConfirm}>
              Review &amp; Confirm →
            </Button>
          </>
        ) : step === 'confirm' ? (
          <>
            <Button variant="secondary" onClick={() => setStep('form')}>
              ← Back to Edit
            </Button>
            <Button variant={txType === 'PAYIN' ? 'success' : 'primary'} onClick={handleSubmit}>
              Confirm &amp; Submit {txType === 'PAYIN' ? 'Pay-In' : 'Pay-Out'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setStep('form')}>
              Create Another
            </Button>
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          </>
        )
      }
    >
      {/* Stepper indicator */}
      <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[var(--color-border)] text-[12px]">
        {[
          { id: 'form', label: '1. Details & Method' },
          { id: 'confirm', label: '2. Confirmation' },
          { id: 'result', label: '3. Receipt' },
        ].map((s, idx) => (
          <React.Fragment key={s.id}>
            <span
              className={`px-2.5 py-1 rounded-full font-semibold ${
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

      {step === 'form' && (
        <div className="flex flex-col gap-4">
          {/* Type & User Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Transaction Direction</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTxType('PAYIN')}
                  className={`h-9 rounded-lg border text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 ${
                    txType === 'PAYIN'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" /> Pay In
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('PAYOUT')}
                  className={`h-9 rounded-lg border text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 ${
                    txType === 'PAYOUT'
                      ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-[var(--color-border)] text-[var(--color-text-muted)]'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" /> Pay Out
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">User Flow</label>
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
                        setUserId(EXISTING_USERS[0]);
                      }
                    }}
                    className={`h-9 rounded-lg border text-[12px] font-semibold ${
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

          {/* Portal + User ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Portal</label>
              <select
                value={portalId}
                onChange={(e) => setPortalId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
              >
                {portals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.mode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">
                {userType === 'Existing User' ? 'Select Existing User ID' : 'Assign New User ID'}
              </label>
              {userType === 'Existing User' ? (
                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                >
                  {EXISTING_USERS.map((u) => (
                    <option key={u} value={u}>
                      {u} (Verified)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. USR-8812"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                />
              )}
              {errors.userId && <p className="text-[11px] text-rose-500 mt-1">{errors.userId}</p>}
            </div>
          </div>

          {userType === 'New User' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Enter customer full name"
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                />
                {errors.newUserName && <p className="text-[11px] text-rose-500 mt-1">{errors.newUserName}</p>}
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Phone / Contact</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                />
              </div>
            </div>
          )}

          {/* Currency & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Currency</label>
              <select
                value={currency}
                onChange={(e) => handleCurrencySelect(e.target.value as CurrencyCode)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
              >
                {currencies.map((c) => (
                  <option key={c.id} value={c.currency}>
                    {c.currency} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Payment Method</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
              >
                {selectedCurrencyObj.supportedModes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Amount ({currency})</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-bold tabular-nums"
              />
              {errors.amount && <p className="text-[11px] text-rose-500 mt-1">{errors.amount}</p>}
            </div>
          </div>

          {/* Method-specific panel: UPI, Bank Transfer, or Crypto Network */}
          {paymentMode === 'UPI' && (
            <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold mb-1">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                  {txType === 'PAYIN' ? 'Assigned Merchant UPI VPA' : 'Beneficiary UPI VPA *'}
                </label>
                <input
                  type="text"
                  value={upiHandle}
                  onChange={(e) => setUpiHandle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                />
                {errors.upiHandle && <p className="text-[11px] text-rose-500 mt-1">{errors.upiHandle}</p>}
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">UTR / Reference Number *</label>
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="12-digit UTR"
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-mono"
                />
                {errors.utr && <p className="text-[11px] text-rose-500 mt-1">{errors.utr}</p>}
              </div>
            </div>
          )}

          {['IMPS', 'NEFT', 'RTGS', 'Bank Transfer', 'AANI'].includes(paymentMode) && (
            <div className="p-3.5 rounded-xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold mb-1">
                  <Building2 className="w-3.5 h-3.5 text-sky-600" />
                  IFSC &amp; Bank Account *
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                />
                {errors.bankAccount && <p className="text-[11px] text-rose-500 mt-1">{errors.bankAccount}</p>}
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Bank Reference / UTR *</label>
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-mono"
                />
                {errors.utr && <p className="text-[11px] text-rose-500 mt-1">{errors.utr}</p>}
              </div>
            </div>
          )}

          {paymentMode.startsWith('Crypto') && (
            <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold mb-1">
                  <Bitcoin className="w-3.5 h-3.5 text-indigo-600" />
                  Crypto Network
                </label>
                <select
                  value={cryptoNetwork}
                  onChange={(e) => setCryptoNetwork(e.target.value as typeof cryptoNetwork)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                >
                  <option value="TRON (TRC20)">TRON (TRC20) — Fee ~1 USDT</option>
                  <option value="Ethereum (ERC20)">Ethereum (ERC20) — Fee ~4 USDT</option>
                  <option value="BNB Smart Chain (BEP20)">BNB Smart Chain (BEP20)</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Wallet Address *</label>
                <input
                  type="text"
                  value={cryptoAddress}
                  onChange={(e) => setCryptoAddress(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-mono"
                />
                {errors.cryptoAddress && <p className="text-[11px] text-rose-500 mt-1">{errors.cryptoAddress}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold mb-1">TxHash / Reference *</label>
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <label className="block text-[12px] font-semibold mb-1">Remarks (Optional)</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Internal note for review desk"
                className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-[11.5px] text-[var(--color-text-muted)] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
              />
              Simulate gateway error
            </label>
          </div>
        </div>
      )}

      {step === 'confirm' && (
        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex flex-col gap-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-muted)]">Transaction Type</span>
              <Badge tone={txType === 'PAYIN' ? 'success' : 'danger'}>{txType}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-muted)]">Portal</span>
              <span className="font-bold">{selectedPortal?.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-muted)]">User</span>
              <span className="font-semibold">
                {userId} ({userType})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-muted)]">Payment Mode</span>
              <span className="font-semibold">
                {paymentMode} {paymentMode.startsWith('Crypto') ? `· ${cryptoNetwork}` : ''}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-muted)]">Amount</span>
              <span className="text-[16px] font-extrabold tabular-nums">
                {formatCompactCurrency(Number(amount), currency)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[var(--color-text-muted)]">Estimated Fee ({feePct}%)</span>
              <span className="font-semibold tabular-nums">{formatCompactCurrency(estFee, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[var(--color-text-muted)]">UTR / Reference</span>
              <span className="font-mono font-semibold">{utr}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 flex items-center gap-2.5 text-[12px] text-teal-800 dark:text-teal-200">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Local demo mode: submitting creates a Pending transaction inside your local store without touching any live production bank rails.
            </span>
          </div>
        </div>
      )}

      {step === 'result' && (
        <div className="py-4 text-center flex flex-col items-center gap-3">
          {resultError ? (
            <>
              <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-[16px] font-bold text-rose-700">Transaction Submission Failed</h3>
              <p className="text-[12.5px] text-[var(--color-text-muted)] max-w-md">{resultError}</p>
            </>
          ) : (
            createdTx && (
              <>
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-[16px] font-bold text-[var(--color-text-main)]">
                  {createdTx.type === 'PAYIN' ? 'Manual Pay-In Created' : 'Manual Pay-Out Created'}
                </h3>
                <p className="text-[12.5px] text-[var(--color-text-muted)]">
                  Queued for Live Status review. You can approve or inspect it immediately from the Dashboard or Funds Report.
                </p>
                <div className="w-full max-w-md p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-left flex flex-col gap-2 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--color-text-muted)]">Display ID</span>
                    <div className="flex items-center gap-2 font-bold">
                      <span>{createdTx.displayId}</span>
                      <CopyButton value={createdTx.displayId} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--color-text-muted)]">UTR / Hash</span>
                    <div className="flex items-center gap-2 font-mono">
                      <span>{createdTx.utr}</span>
                      <CopyButton value={createdTx.utr} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--color-text-muted)]">Status</span>
                    <Badge tone={statusTone(createdTx.reviewStatus)}>{createdTx.reviewStatus}</Badge>
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}
    </Modal>
  );
};
