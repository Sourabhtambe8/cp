import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Link2, Settings, X } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { CurrencyCode, GeneratedLink, PaymentMode, UserType } from '../../types';
import { Button } from '../common/Button';
import { CopyButton } from '../common/CopyButton';

interface LinkTransactionPanelProps {
  onClose?: () => void;
  showViewAllLinks?: boolean;
}

export const LinkTransactionPanel: React.FC<LinkTransactionPanelProps> = ({
  onClose,
  showViewAllLinks = true,
}) => {
  const { portals, currencies, generateLink, pushToast } = usePartner();

  const [txType, setTxType] = useState<'Pay In' | 'Pay Out'>('Pay In');
  const [portalName, setPortalName] = useState<string>(portals[0]?.name ?? 'Alpha Payments');
  const [alias, setAlias] = useState<string>('');
  const [aliasTouched, setAliasTouched] = useState<boolean>(false);
  const [currency, setCurrency] = useState<CurrencyCode | ''>('INR');
  const [currencyEditable, setCurrencyEditable] = useState<boolean>(true);
  const [userId, setUserId] = useState<string>('');
  const [userIdEditable, setUserIdEditable] = useState<boolean>(true);
  const [mode, setMode] = useState<PaymentMode | ''>('UPI');
  const [modeEditable, setModeEditable] = useState<boolean>(true);
  const [expireMinutes, setExpireMinutes] = useState<string>('30');
  const [userType, setUserType] = useState<UserType>('Existing User');
  const [latestLink, setLatestLink] = useState<GeneratedLink | null>(null);

  const availableModes = useMemo(() => {
    if (!currency) return [];
    const found = currencies.find((c) => c.currency === currency);
    return found ? found.supportedModes : (['UPI', 'IMPS', 'Bank Transfer'] as PaymentMode[]);
  }, [currencies, currency]);

  const aliasError = aliasTouched && !alias.trim() ? 'Alias is required.' : '';

  const handleCurrencyChange = (next: CurrencyCode | '') => {
    setCurrency(next);
    if (!next) {
      setMode('');
    } else {
      const found = currencies.find((c) => c.currency === next);
      setMode(found?.supportedModes[0] ?? 'UPI');
    }
  };

  const handleGenerate = () => {
    setAliasTouched(true);
    if (!alias.trim()) {
      pushToast({ type: 'error', title: 'Validation Error', description: 'Alias is required to generate a portal link.' });
      return;
    }
    if (!currency || !mode) {
      pushToast({ type: 'error', title: 'Validation Error', description: 'Please select a currency and payment mode.' });
      return;
    }

    const link = generateLink({
      type: txType,
      portalName,
      alias: alias.trim(),
      currency,
      userId: userId.trim() || `USR-${Math.floor(1000 + Math.random() * 8999)}`,
      mode,
      expireMinutes: Math.max(5, Number(expireMinutes) || 30),
      userType,
    });
    setLatestLink(link);
  };

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
      {/* Header matching step_26_media_0.png */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-[var(--color-text-main)]">Transaction Configuration</h2>
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Configure your transaction and generate a portal link.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Transaction Configuration"
            className="w-8 h-8 rounded-lg border border-[var(--color-border)] inline-flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Transaction Type */}
      <div className="mt-4">
        <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-2">
          Transaction Type
        </label>
        <div className="inline-flex p-1 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
          {(['Pay In', 'Pay Out'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTxType(t)}
              className={`px-6 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all ${
                txType === t
                  ? 'bg-[var(--color-bg-card)] text-[var(--color-text-main)] shadow-sm border border-[var(--color-border)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Form Grid */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1.5">
            Select Portal
          </label>
          <select
            value={portalName}
            onChange={(e) => setPortalName(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {portals.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1.5">
            Alias
          </label>
          <input
            type="text"
            value={alias}
            onBlur={() => setAliasTouched(true)}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="Enter alias"
            className={`w-full h-10 px-3 rounded-xl border bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 ${
              aliasError
                ? 'border-rose-400 focus:ring-rose-400'
                : 'border-[var(--color-border)] focus:ring-indigo-500'
            }`}
          />
          {aliasError && <p className="text-[11px] text-rose-500 mt-1 font-medium">{aliasError}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[var(--color-text-main)]">Select Currency</label>
            <label className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--color-text-body)] cursor-pointer">
              <input
                type="checkbox"
                checked={currencyEditable}
                onChange={(e) => setCurrencyEditable(e.target.checked)}
                className="rounded text-[#1d4ed8]"
              />
              Edit
            </label>
          </div>
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode | '')}
            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Currency</option>
            {currencies.map((c) => (
              <option key={c.id} value={c.currency}>
                {c.currency} — {c.currencyName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[var(--color-text-main)]">User ID</label>
            <label className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--color-text-body)] cursor-pointer">
              <input
                type="checkbox"
                checked={userIdEditable}
                onChange={(e) => setUserIdEditable(e.target.checked)}
                className="rounded text-[#1d4ed8]"
              />
              Edit
            </label>
          </div>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter User ID"
            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-semibold text-[var(--color-text-main)]">Select Mode</label>
            <label className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--color-text-body)] cursor-pointer">
              <input
                type="checkbox"
                checked={modeEditable}
                onChange={(e) => setModeEditable(e.target.checked)}
                className="rounded text-[#1d4ed8]"
              />
              Edit
            </label>
          </div>
          <select
            value={mode}
            disabled={!currency}
            onChange={(e) => setMode(e.target.value as PaymentMode)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {!currency ? (
              <option value="">Select a currency first</option>
            ) : (
              availableModes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1.5">
            Expire Time (mins)
          </label>
          <input
            type="number"
            min={5}
            max={1440}
            value={expireMinutes}
            onChange={(e) => setExpireMinutes(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* User Type */}
      <div className="mt-4">
        <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-2">
          User Type
        </label>
        <div className="inline-flex p-1 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
          {(['Existing User', 'New User'] as const).map((ut) => (
            <button
              key={ut}
              type="button"
              onClick={() => setUserType(ut)}
              className={`px-5 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all ${
                userType === ut
                  ? 'bg-[var(--color-bg-card)] text-[var(--color-text-main)] shadow-sm border border-[var(--color-border)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              {ut}
            </button>
          ))}
        </div>
      </div>

      {/* Generated Portal Link Banner */}
      <div className="mt-5 p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-[#1d4ed8] flex items-center justify-center shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-[#1d4ed8] dark:text-indigo-300">
              Generated Portal Link
            </div>
            {latestLink ? (
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <code className="text-[12px] text-[var(--color-text-main)] font-mono truncate max-w-md">
                  {latestLink.url}
                </code>
                <CopyButton value={latestLink.url} label="Copy Link" />
              </div>
            ) : (
              <p className="text-[12px] text-[var(--color-text-muted)]">
                Generate a link that can be shared with anyone.
              </p>
            )}
          </div>
        </div>

        <Button type="button" variant="secondary" onClick={handleGenerate} className="shrink-0 border-[#1d4ed8]/30 text-[#1d4ed8]">
          Generate New Link
        </Button>
      </div>

      {showViewAllLinks && (
        <div className="mt-3">
          <Link
            to="/commerce-partner/link-generator"
            className="text-[12.5px] font-semibold text-[#1d4ed8] hover:underline"
          >
            View All Links →
          </Link>
        </div>
      )}
    </div>
  );
};
