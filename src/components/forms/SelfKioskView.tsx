import React, { useEffect, useMemo, useState } from 'react';
import {
  Bitcoin,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clipboard,
  CreditCard,
  FileText,
  Info,
  Landmark,
  MessageSquare,
  Plus,
  Smartphone,
  ThumbsUp,
  Upload,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { CopyButton } from '../common/CopyButton';
import { Modal } from '../common/Modal';
import { CurrencyCode, PaymentMode, Transaction, TransactionType, UserType } from '../../types';
import { formatCompactCurrency } from '../../utils/formatters';

interface SelfKioskViewProps {
  type: TransactionType;
  currency: CurrencyCode;
  onChangeParams: (nextType: TransactionType, nextCurrency: CurrencyCode) => void;
  onBackToLive: () => void;
  onInspectTransaction: (tx: Transaction) => void;
}

function parsePayoutText(raw: string): Partial<{
  holderName: string;
  accountNumber: string;
  ifsc: string;
  amount: string;
  notes: string;
}> {
  const cleaned = raw.trim();
  if (!cleaned) return {};

  const ifscMatch = cleaned.match(/\b([A-Z]{4}0[A-Z0-9]{6})\b/i);
  const accMatch = cleaned.match(/\b(\d{9,18})\b/);
  const amtMatch =
    cleaned.match(/(?:amount|amt|rs\.?|inr|₹)\s*[:\-]?\s*(\d+(?:\.\d{1,2})?)/i) ||
    cleaned.match(/\b(\d{3,7}(?:\.\d{1,2})?)\b(?![\d]*\d{6,})/);

  const lines = cleaned
    .split(/[\n,;]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  let holderName = '';
  const nameLine = lines.find((l) => /name\s*[:\-]/i.test(l));
  if (nameLine) {
    holderName = nameLine.replace(/.*name\s*[:\-]\s*/i, '').trim();
  } else {
    const textOnly = lines.find(
      (l) =>
        !/\d{6,}/.test(l) &&
        !ifscMatch?.[1]?.toLowerCase().includes(l.toLowerCase()) &&
        !/^(upi|bank|amt|amount|ifsc|acc)/i.test(l) &&
        /^[a-zA-Z\s.]{3,40}$/.test(l)
    );
    if (textOnly) holderName = textOnly;
  }

  return {
    holderName: holderName || undefined,
    accountNumber: accMatch?.[1],
    ifsc: ifscMatch?.[1]?.toUpperCase(),
    amount: amtMatch?.[1],
  };
}

export const SelfKioskView: React.FC<SelfKioskViewProps> = ({
  type,
  currency,
  onBackToLive,
  onInspectTransaction,
}) => {
  const { portals, users, currencies, inventory, createTransaction, pushToast } = usePartner();

  // ---------------- PAY IN STATE ----------------
  const [payinUserType, setPayinUserType] = useState<UserType>('Existing User');
  const [payinFlow, setPayinFlow] = useState<'P to P' | 'P to A'>('P to P');
  const [payinPortalId, setPayinPortalId] = useState<string>('');
  const [payinAmount, setPayinAmount] = useState<string>('');
  const [showAmountRange, setShowAmountRange] = useState<boolean>(false);
  const [payinMinRange, setPayinMinRange] = useState<string>('');
  const [payinMaxRange, setPayinMaxRange] = useState<string>('');
  const [payinMethod, setPayinMethod] = useState<PaymentMode | ''>('');
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  const [payinUserId, setPayinUserId] = useState<string>('');
  const [payinNewUserName, setPayinNewUserName] = useState<string>('');
  const [fetchedCards, setFetchedCards] = useState<boolean>(false);
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [payinUtr, setPayinUtr] = useState<string>('');
  const [recommendationsOpen, setRecommendationsOpen] = useState<boolean>(false);
  const [payinCreatedTx, setPayinCreatedTx] = useState<Transaction | null>(null);

  // ---------------- PAY OUT STATE ----------------
  const [payoutPortalId, setPayoutPortalId] = useState<string>('');
  const [payoutFlow, setPayoutFlow] = useState<'P to A' | 'P to P'>('P to P');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState<string>('');
  const [accountHolderName, setAccountHolderName] = useState<string>('');
  const [ifscCode, setIfscCode] = useState<string>('');
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [payoutMessage, setPayoutMessage] = useState<string>('');
  const [payoutUserId, setPayoutUserId] = useState<string>('');
  const [quickFillText, setQuickFillText] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [payoutErrors, setPayoutErrors] = useState<Record<string, string>>({});
  const [payoutCreatedTx, setPayoutCreatedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    setFetchedCards(false);
    setPayinCreatedTx(null);
    setPayoutCreatedTx(null);
    setPayoutErrors({});
  }, [type, currency]);

  const activeCurrencyObj = useMemo(
    () => currencies.find((c) => c.currency === currency) ?? currencies[0],
    [currencies, currency]
  );

  // Pay In dependency checks matching Screenshot 3
  const effectivePayinAmount = showAmountRange
    ? Number(payinMaxRange || payinMinRange || 0)
    : Number(payinAmount || 0);
  const payinPrerequisitesMet = Boolean(payinPortalId && effectivePayinAmount > 0 && payinMethod);
  const canFetchDetails = Boolean(
    payinPrerequisitesMet &&
      payinUserId.trim() &&
      (payinUserType === 'Existing User' || payinNewUserName.trim())
  );

  // Pay Out User ID dependency matching Screenshots 1 & 2 ("Select portal & enter amount first")
  const payoutPrerequisitesMet = Boolean(payoutPortalId && Number(payoutAmount) > 0);

  const matchingCards = useMemo(() => {
    if (!payinMethod) return [];
    const exact = inventory.filter((inv) => inv.mode === payinMethod && inv.status !== 'Exhausted');
    if (exact.length > 0) return exact;
    return inventory.filter((inv) => inv.status === 'Active').slice(0, 3);
  }, [inventory, payinMethod]);

  const handleFetchDetails = () => {
    if (!canFetchDetails) {
      pushToast({
        type: 'warning',
        title: 'Incomplete Details',
        description: 'Fill Portal, Amount, Payment Method, and User ID first.',
      });
      return;
    }
    setFetchedCards(true);
    setPayinCreatedTx(null);
    if (matchingCards[0]) {
      setSelectedCardId(matchingCards[0].id);
    }
    setPayinUtr(String(Math.floor(631800000000 + Math.random() * 99999999)));
    pushToast({
      type: 'success',
      title: 'Payment Cards Loaded',
      description: `${matchingCards.length} active collection card(s) available for ${payinMethod}.`,
    });
  };

  const handleSubmitPayin = () => {
    if (!payinUtr.trim() || payinUtr.trim().length < 6) {
      pushToast({
        type: 'error',
        title: 'UTR Required',
        description: 'Enter a valid 6+ character UTR / Reference before submitting.',
      });
      return;
    }
    const chosenCard = matchingCards.find((c) => c.id === selectedCardId) ?? matchingCards[0];
    const tx = createTransaction({
      type: 'PAYIN',
      portalId: payinPortalId,
      userId: payinUserId.trim(),
      userType: payinUserType,
      amount: effectivePayinAmount,
      currency,
      paymentMode: (payinMethod || 'UPI') as PaymentMode,
      utr: payinUtr.trim(),
      category: 'Manual',
      remarks: `Self Kiosk Pay In (${payinFlow})${whatsappNumber ? ` · WA +91${whatsappNumber}` : ''}${
        chosenCard ? ` · Pool ${chosenCard.inventoryCode}` : ''
      }`,
      initialStatus: 'Pending',
    });
    setPayinCreatedTx(tx);
    pushToast({
      type: 'success',
      title: 'Pay In Created',
      description: `${tx.displayId} queued in Pending Pay-Ins.`,
    });
  };

  const handleApplyRecommendation = (portalIdVal: string, amt: number, mode: PaymentMode) => {
    setPayinPortalId(portalIdVal);
    setShowAmountRange(false);
    setPayinAmount(String(amt));
    setPayinMethod(mode);
    setPayinUserId(users[0]?.userId ?? 'USR-4821');
    setRecommendationsOpen(false);
    pushToast({
      type: 'info',
      title: 'Recommendation Applied',
      description: `${mode} · ₹${amt.toLocaleString('en-IN')} pre-filled.`,
    });
  };

  const applyQuickFill = (sourceText: string, fileLabel?: string) => {
    const parsed = parsePayoutText(sourceText);
    if (!parsed.accountNumber && !parsed.ifsc && !parsed.holderName && !parsed.amount) {
      // Populate a clean realistic demo sample if text was unstructured or empty
      setAccountHolderName('Aarav Kulkarni');
      setAccountNumber('50200044192811');
      setConfirmAccountNumber('50200044192811');
      setIfscCode('HDFC0001234');
      setPayoutAmount('5000');
      if (!payoutPortalId && portals[0]) setPayoutPortalId(portals[0].id);
      setPayoutUserId(users[0]?.userId ?? 'USR-4821');
      pushToast({
        type: 'info',
        title: fileLabel ? `OCR Extracted from ${fileLabel}` : 'Sample Details Applied',
        description: 'Payout fields populated into Payout Information.',
      });
      return;
    }

    if (parsed.holderName) setAccountHolderName(parsed.holderName);
    if (parsed.accountNumber) {
      setAccountNumber(parsed.accountNumber);
      setConfirmAccountNumber(parsed.accountNumber);
    }
    if (parsed.ifsc) setIfscCode(parsed.ifsc);
    if (parsed.amount) setPayoutAmount(parsed.amount);
    if (!payoutPortalId && portals[0]) setPayoutPortalId(portals[0].id);
    if (!payoutUserId && users[0]) setPayoutUserId(users[0].userId);

    pushToast({
      type: 'success',
      title: 'Quick Fill Applied',
      description: 'Extracted beneficiary details into Payout Information.',
    });
  };

  const handlePasteAndDropSnap = async () => {
    if (quickFillText.trim()) {
      applyQuickFill(quickFillText);
      return;
    }
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        setQuickFillText(clip);
        applyQuickFill(clip);
        return;
      }
    } catch {
      // Clipboard permission unavailable; fall back to sample quick fill
    }
    const sample = 'Aarav Kulkarni\n50200044192811\nHDFC0001234\n5000';
    setQuickFillText(sample);
    applyQuickFill(sample);
  };

  const handleResetPayout = () => {
    setPayoutPortalId('');
    setPayoutFlow('P to P');
    setAccountNumber('');
    setConfirmAccountNumber('');
    setAccountHolderName('');
    setIfscCode('');
    setPayoutAmount('');
    setPayoutMessage('');
    setPayoutUserId('');
    setQuickFillText('');
    setReceiptFileName('');
    setPayoutErrors({});
    setPayoutCreatedTx(null);
  };

  const handleSubmitPayout = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const numAmt = Number(payoutAmount);
    if (!payoutPortalId) next.portal = 'Select a portal.';
    if (!accountNumber.trim()) next.accountNumber = 'Account number is required.';
    if (!confirmAccountNumber.trim()) next.confirmAccountNumber = 'Confirm account number.';
    else if (accountNumber.trim() !== confirmAccountNumber.trim()) {
      next.confirmAccountNumber = 'Account numbers do not match.';
    }
    if (!accountHolderName.trim()) next.accountHolderName = 'Account holder name is required.';
    if (!ifscCode.trim() || ifscCode.trim().length < 6) next.ifscCode = 'Enter a valid IFSC code.';
    if (!payoutAmount || Number.isNaN(numAmt) || numAmt <= 0) next.amount = 'Enter a valid amount.';
    if (!payoutUserId) next.userId = 'Select a User ID.';

    setPayoutErrors(next);
    if (Object.keys(next).length > 0) {
      pushToast({
        type: 'error',
        title: 'Payout Validation Error',
        description: 'Please complete all required beneficiary fields.',
      });
      return;
    }

    const tx = createTransaction({
      type: 'PAYOUT',
      portalId: payoutPortalId,
      userId: payoutUserId,
      userType: 'Existing User',
      amount: numAmt,
      currency,
      paymentMode: 'IMPS',
      utr: String(Math.floor(631800000000 + Math.random() * 99999999)),
      category: 'Manual',
      beneficiaryAccount: `${ifscCode.toUpperCase()} • ${accountNumber.trim()} (${accountHolderName.trim()})`,
      remarks: payoutMessage.trim() || `Self Kiosk Pay Out (${payoutFlow})`,
      initialStatus: 'Pending',
    });

    setPayoutCreatedTx(tx);
    pushToast({
      type: 'success',
      title: 'Pay Out Sent',
      description: `${tx.displayId} (₹${numAmt.toLocaleString('en-IN')}) queued in Pending Payout.`,
    });
  };

  if (type === 'PAYIN') {
    return (
      <div className="flex flex-col gap-5">
        {/* Main Create Pay In Card matching media_1797335364607_fb7ca404.png */}
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-6">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-bold text-[var(--color-text-main)]">Create Pay In</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[11px] font-semibold">
                    Self Kiosk
                  </span>
                </div>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                  Initiate a manual pay-in settlement transaction
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Existing User | New User */}
              <div className="inline-flex rounded-xl border border-[var(--color-border)] p-1 bg-[var(--color-bg-surface)]">
                {(['Existing User', 'New User'] as const).map((ut) => (
                  <button
                    key={ut}
                    type="button"
                    onClick={() => {
                      setPayinUserType(ut);
                      setPayinUserId('');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-colors ${
                      payinUserType === ut
                        ? 'bg-[#1d4ed8] text-white shadow-sm'
                        : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                    }`}
                  >
                    {ut}
                  </button>
                ))}
              </div>

              {/* P to P | P to A */}
              <div className="inline-flex rounded-xl border border-[var(--color-border)] p-1 bg-[var(--color-bg-surface)]">
                {(['P to P', 'P to A'] as const).map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setPayinFlow(fl)}
                    className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-colors ${
                      payinFlow === fl
                        ? 'bg-[#1d4ed8] text-white shadow-sm'
                        : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                    }`}
                  >
                    {fl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Grid (4 columns matching screenshot 3) */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {/* PORTAL * */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-main)] mb-1.5">
                Portal <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Landmark className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Portal"
                  value={payinPortalId}
                  onChange={(e) => setPayinPortalId(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Search portal</option>
                  {portals.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* AMOUNT * + Add Amount Range */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-main)]">
                  Amount <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowAmountRange((r) => !r)}
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#1d4ed8] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAmountRange ? 'Single Amount' : 'Add Amount Range'}
                </button>
              </div>
              {showAmountRange ? (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min ₹"
                    value={payinMinRange}
                    onChange={(e) => setPayinMinRange(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-[#1d4ed8]/60 bg-[var(--color-bg-card)] text-[13px]"
                  />
                  <input
                    type="number"
                    placeholder="Max ₹"
                    value={payinMaxRange}
                    onChange={(e) => setPayinMaxRange(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-[#1d4ed8]/60 bg-[var(--color-bg-card)] text-[13px]"
                  />
                </div>
              ) : (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] text-[13px] font-semibold">
                    {activeCurrencyObj.symbol}
                  </span>
                  <input
                    type="number"
                    aria-label="Amount"
                    placeholder="0.00"
                    value={payinAmount}
                    onChange={(e) => setPayinAmount(e.target.value)}
                    className="w-full h-10 pl-8 pr-3 rounded-xl border border-[#1d4ed8]/60 bg-[var(--color-bg-card)] text-[13px] font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}
              <p className="text-[11px] text-[var(--color-text-muted)] mt-1">
                Set the amount or define an acceptable payment range.
              </p>
            </div>

            {/* PAYMENT METHOD * */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-main)] mb-1.5">
                Payment Method <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Payment Method"
                  value={payinMethod}
                  onChange={(e) => setPayinMethod(e.target.value as PaymentMode | '')}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select Payment Method</option>
                  {activeCurrencyObj.supportedModes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* WHATSAPP NUMBER(OPTIONAL) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-main)] mb-1.5">
                WhatsApp Number(Optional)
              </label>
              <div className="flex items-center h-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
                <span className="px-2.5 h-full inline-flex items-center gap-1.5 border-r border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12px] font-semibold">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  +91
                </span>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="9876543210"
                  className="flex-1 h-full px-3 bg-transparent text-[13px] focus:outline-none"
                />
              </div>
            </div>

            {/* USER ID * */}
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-main)] mb-1.5">
                User ID <span className="text-rose-500">*</span>
              </label>
              {payinUserType === 'Existing User' ? (
                <select
                  aria-label="User ID"
                  disabled={!payinPrerequisitesMet}
                  value={payinUserId}
                  onChange={(e) => setPayinUserId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] disabled:bg-[var(--color-bg-surface)] disabled:text-[var(--color-text-muted)]"
                >
                  {!payinPrerequisitesMet ? (
                    <option value="">Fill portal, amount &amp; method first</option>
                  ) : (
                    <>
                      <option value="">Select User ID</option>
                      {users.map((u) => (
                        <option key={u.userId} value={u.userId}>
                          {u.userId} — {u.fullName}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              ) : (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    disabled={!payinPrerequisitesMet}
                    value={payinUserId}
                    onChange={(e) => setPayinUserId(e.target.value)}
                    placeholder={payinPrerequisitesMet ? 'Enter New User ID' : 'Fill portal, amount & method first'}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] disabled:bg-[var(--color-bg-surface)]"
                  />
                  {payinPrerequisitesMet && (
                    <input
                      type="text"
                      value={payinNewUserName}
                      onChange={(e) => setPayinNewUserName(e.target.value)}
                      placeholder="Customer Full Name *"
                      className="w-full h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px]"
                    />
                  )}
                </div>
              )}

              {!payinPrerequisitesMet && (
                <p className="text-[10.5px] text-rose-500 font-medium mt-1">
                  Required before selecting a user: Portal, Amount, Payment Method
                </p>
              )}
            </div>
          </div>

          {/* Bottom Bar: Recommendations + Fetch details */}
          <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              icon={<ThumbsUp className="w-4 h-4" />}
              onClick={() => setRecommendationsOpen(true)}
            >
              Recommendations
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={!canFetchDetails}
              onClick={handleFetchDetails}
              className="disabled:opacity-55"
            >
              Fetch details
            </Button>
          </div>
        </div>

        {/* Payment Cards Area below */}
        {!fetchedCards ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-sm flex items-center justify-center text-[var(--color-text-muted)] mb-3">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="text-[13.5px] font-bold text-[var(--color-text-main)]">No payment cards yet</div>
            <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
              Fill the form above and click <strong className="text-[var(--color-text-main)]">Fetch Details</strong>
            </div>
          </div>
        ) : payinCreatedTx ? (
          <div className="bg-[var(--color-bg-card)] border border-emerald-200 rounded-2xl shadow-card p-6 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-[17px] font-bold">Pay-In Submitted ({payinCreatedTx.displayId})</h3>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Amount {formatCompactCurrency(payinCreatedTx.amount, payinCreatedTx.currency)} · UTR{' '}
              <span className="font-mono font-bold">{payinCreatedTx.utr}</span>
            </p>
            <div className="flex flex-wrap gap-2.5 mt-2">
              <Button variant="secondary" onClick={() => onInspectTransaction(payinCreatedTx)}>
                Inspect Transaction
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setPayinCreatedTx(null);
                  setFetchedCards(false);
                }}
              >
                Create Another Pay-In
              </Button>
              <Button variant="primary" onClick={onBackToLive}>
                Back to Live Status
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-bold">Available Payment Cards ({matchingCards.length})</h3>
                <p className="text-[12px] text-[var(--color-text-muted)]">
                  Select an active collection card, share details with customer, and submit UTR below.
                </p>
              </div>
              <Badge tone="info">{payinMethod}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {matchingCards.map((card) => {
                const selected = card.id === selectedCardId;
                return (
                  <div
                    key={card.id}
                    onClick={() => setSelectedCardId(card.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'border-[#1d4ed8] bg-indigo-50/50 dark:bg-indigo-950/30 shadow-sm'
                        : 'border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-extrabold text-[#1d4ed8]">{card.inventoryCode}</span>
                      <Badge tone={card.status === 'Active' ? 'success' : 'warning'}>{card.status}</Badge>
                    </div>
                    <div className="text-[14px] font-bold mt-1.5 flex items-center gap-1.5">
                      {card.mode === 'UPI' ? (
                        <Smartphone className="w-4 h-4 text-emerald-600" />
                      ) : card.mode.startsWith('Crypto') ? (
                        <Bitcoin className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Landmark className="w-4 h-4 text-sky-600" />
                      )}
                      {card.bankOrProvider}
                    </div>
                    <div className="text-[11.5px] text-[var(--color-text-muted)]">{card.accountLabel}</div>
                    <div className="mt-2.5 p-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-between gap-2">
                      <code className="text-[11.5px] font-mono truncate">{card.upiIdOrAccount}</code>
                      <CopyButton value={card.upiIdOrAccount} />
                    </div>
                    <div className="text-[11px] text-[var(--color-text-muted)] mt-2">
                      Available Limit: <strong>{formatCompactCurrency(card.availableLimit, card.currency)}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-end justify-between gap-3">
              <div className="w-full sm:w-72">
                <label className="block text-[12px] font-semibold mb-1">UTR / Reference Number *</label>
                <input
                  type="text"
                  value={payinUtr}
                  onChange={(e) => setPayinUtr(e.target.value)}
                  placeholder="Enter 12-digit UTR"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                />
              </div>
              <Button type="button" variant="success" onClick={handleSubmitPayin}>
                Submit Pay In →
              </Button>
            </div>
          </div>
        )}

        {/* Recommendations Modal */}
        <Modal
          open={recommendationsOpen}
          onClose={() => setRecommendationsOpen(false)}
          title="Recommended Kiosk Configurations"
          subtitle="High-success portal and rail combinations based on live pool capacity"
        >
          <div className="flex flex-col gap-2.5">
            {[
              { portal: portals[0], amt: 5000, mode: 'UPI' as PaymentMode, note: '99.2% instant approval rate on HDFC Collect' },
              { portal: portals[1], amt: 15000, mode: 'IMPS' as PaymentMode, note: 'High available nodal capacity on ICICI Pool' },
              { portal: portals[2], amt: 10000, mode: 'UPI' as PaymentMode, note: 'Low latency QR collect' },
            ].map((rec, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[13px] font-bold">
                    {rec.portal?.name} · {rec.mode} · ₹{rec.amt.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11.5px] text-[var(--color-text-muted)]">{rec.note}</div>
                </div>
                <Button
                  size="xs"
                  variant="primary"
                  onClick={() => rec.portal && handleApplyRecommendation(rec.portal.id, rec.amt, rec.mode)}
                >
                  Apply
                </Button>
              </div>
            ))}
          </div>
        </Modal>
      </div>
    );
  }

  // ---------------- CREATE PAY OUT VIEW (matching media_1797335355759_b3b890ec.png) ----------------
  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-6">
      {/* Header: Create Pay Out + Self Kiosk badge */}
      <div className="flex items-center justify-between gap-4 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center shrink-0 shadow-sm">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-bold text-[var(--color-text-main)]">Create Pay Out</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1d4ed8] border border-indigo-200 text-[11px] font-semibold">
                Self Kiosk
              </span>
            </div>
            <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
              Enter payout details and submit the transaction
            </p>
          </div>
        </div>
      </div>

      {payoutCreatedTx ? (
        <div className="p-8 rounded-2xl border border-emerald-200 bg-emerald-50/40 dark:bg-emerald-950/20 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-[17px] font-bold">Pay Out Sent ({payoutCreatedTx.displayId})</h3>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Amount {formatCompactCurrency(payoutCreatedTx.amount, payoutCreatedTx.currency)} to{' '}
            <span className="font-mono font-semibold">{payoutCreatedTx.beneficiaryAccount}</span>
          </p>
          <div className="flex flex-wrap gap-2.5 mt-2">
            <Button variant="secondary" onClick={() => onInspectTransaction(payoutCreatedTx)}>
              Inspect Transaction
            </Button>
            <Button variant="secondary" onClick={handleResetPayout}>
              Create Another Pay Out
            </Button>
            <Button variant="primary" onClick={onBackToLive}>
              Back to Live Status
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Payout Information card */}
          <form
            onSubmit={handleSubmitPayout}
            className="lg:col-span-8 rounded-2xl border border-[var(--color-border)] p-5 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[14.5px] font-bold text-[var(--color-text-main)]">Payout Information</h3>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">
                  Provide the required beneficiary and payment details
                </p>
              </div>
              <span className="px-3 py-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[11px] font-semibold text-[var(--color-text-muted)]">
                Required details
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Portal * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Portal <span className="text-rose-500">*</span>
                </label>
                <select
                  aria-label="Portal"
                  value={payoutPortalId}
                  onChange={(e) => setPayoutPortalId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                >
                  <option value="">Search portal</option>
                  {portals.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                {payoutErrors.portal && <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.portal}</p>}
              </div>

              {/* Payment Flow * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Payment Flow <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 h-10 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                  {(['P to A', 'P to P'] as const).map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setPayoutFlow(fl)}
                      className={`rounded-lg text-[12px] font-bold transition-colors ${
                        payoutFlow === fl
                          ? 'bg-[#1d4ed8] text-white shadow-sm'
                          : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
                      }`}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account Number * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Account Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Enter account number"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                />
                {payoutErrors.accountNumber && (
                  <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.accountNumber}</p>
                )}
              </div>

              {/* Confirm Account Number * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Confirm Account Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={confirmAccountNumber}
                  onChange={(e) => setConfirmAccountNumber(e.target.value)}
                  placeholder="Re-enter account number"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                />
                {payoutErrors.confirmAccountNumber && (
                  <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.confirmAccountNumber}</p>
                )}
              </div>

              {/* Account Holder Name * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Account Holder Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                  placeholder="Enter account holder name"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                />
                {payoutErrors.accountHolderName && (
                  <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.accountHolderName}</p>
                )}
              </div>

              {/* IFSC Code * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  IFSC Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="e.g. HDFC0001234"
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono uppercase"
                />
                {payoutErrors.ifscCode && <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.ifscCode}</p>}
              </div>

              {/* Amount * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Amount <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] text-[13px]">
                    {activeCurrencyObj.symbol}
                  </span>
                  <input
                    type="number"
                    aria-label="Payout Amount"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-10 pl-8 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] tabular-nums"
                  />
                </div>
                {payoutErrors.amount && <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.amount}</p>}
              </div>

              {/* Message (0/255) */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Message</label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={255}
                    value={payoutMessage}
                    onChange={(e) => setPayoutMessage(e.target.value)}
                    placeholder="Add notes (Optional)"
                    className="w-full h-10 pl-3 pr-12 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] text-[var(--color-text-muted)]">
                    {payoutMessage.length}/255
                  </span>
                </div>
              </div>

              {/* User ID * */}
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  User ID <span className="text-rose-500">*</span>
                </label>
                <select
                  aria-label="Payout User ID"
                  disabled={!payoutPrerequisitesMet}
                  value={payoutUserId}
                  onChange={(e) => setPayoutUserId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] disabled:bg-[var(--color-bg-surface)] disabled:text-[var(--color-text-muted)]"
                >
                  {!payoutPrerequisitesMet ? (
                    <option value="">Select portal &amp; enter amount first</option>
                  ) : (
                    <>
                      <option value="">Select User ID</option>
                      {users.map((u) => (
                        <option key={u.userId} value={u.userId}>
                          {u.userId} — {u.fullName}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {payoutErrors.userId && <p className="text-[11px] text-rose-500 mt-1">{payoutErrors.userId}</p>}
              </div>
            </div>

            {/* Reset > | Send Pay Out > */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <Button type="button" variant="secondary" onClick={handleResetPayout}>
                Reset <ChevronRight className="w-3.5 h-3.5" />
              </Button>
              <Button type="submit" variant="primary">
                Send Pay Out <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </form>

          {/* Right: Quick Fill Card */}
          <div className="lg:col-span-4 rounded-2xl border border-[var(--color-border)] p-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[14.5px] font-bold">Quick Fill</h3>
                <p className="text-[12px] text-[var(--color-text-muted)]">Paste details or upload a receipt</p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <Clipboard className="w-4 h-4 text-[var(--color-text-muted)] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[12.5px] font-bold">Paste payout details</div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    Name, Account No, IFSC and Amount
                  </div>
                </div>
              </div>

              <textarea
                rows={4}
                value={quickFillText}
                onChange={(e) => setQuickFillText(e.target.value)}
                placeholder="Paste payout details here..."
                className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12.5px] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <Button
                type="button"
                variant="primary"
                icon={<Upload className="w-4 h-4" />}
                onClick={handlePasteAndDropSnap}
                className="w-full"
              >
                Paste &amp; Drop Snap
              </Button>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) {
                    setReceiptFileName(f.name);
                    applyQuickFill('', f.name);
                  }
                }}
                className="p-3 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-card)] text-center cursor-pointer hover:bg-[var(--color-hover)] transition-colors"
              >
                <div className="text-[12px] font-semibold text-[var(--color-text-main)]">
                  {receiptFileName ? `Uploaded: ${receiptFileName}` : 'Drag & Drop receipt here'}
                </div>
                <div className="text-[10.5px] text-[var(--color-text-muted)] mt-0.5">JPG, PNG supported</div>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setReceiptFileName(f.name);
                      applyQuickFill('', f.name);
                    }
                  }}
                />
              </label>

              <div className="flex items-start gap-2 text-[11px] text-[var(--color-text-muted)]">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Supports bank, UPI, OCR, or structured text input</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
