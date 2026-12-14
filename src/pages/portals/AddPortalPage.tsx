import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Globe,
  Hand,
  IndianRupee,
  LayoutGrid,
  RefreshCw,
  Search,
  Server,
  Shield,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { PortalMode } from '../../types';

export const AddPortalPage: React.FC = () => {
  const { createPortal, pushToast } = usePartner();
  const navigate = useNavigate();

  const [mode, setMode] = useState<PortalMode>('Manual');
  const [portalName, setPortalName] = useState('');
  const [domainIp, setDomainIp] = useState('127.0.0.1');
  const [minAmount, setMinAmount] = useState('100');
  const [amountEditable, setAmountEditable] = useState(true);
  const [enablePayinCb, setEnablePayinCb] = useState(false);
  const [payinCbUrl, setPayinCbUrl] = useState('');
  const [enablePayoutCb, setEnablePayoutCb] = useState(false);
  const [payoutCbUrl, setPayoutCbUrl] = useState('');
  const [enableVerifyUserCb, setEnableVerifyUserCb] = useState(false);
  const [verifyUserCbUrl, setVerifyUserCbUrl] = useState('');
  const [hsmSecurity, setHsmSecurity] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleClear = () => {
    setPortalName('');
    setDomainIp('127.0.0.1');
    setMinAmount('100');
    setAmountEditable(true);
    setEnablePayinCb(false);
    setPayinCbUrl('');
    setEnablePayoutCb(false);
    setPayoutCbUrl('');
    setEnableVerifyUserCb(false);
    setVerifyUserCbUrl('');
    setHsmSecurity(false);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!portalName.trim()) nextErrors.portalName = 'Portal Name is required.';
    if (!minAmount || Number(minAmount) <= 0) nextErrors.minAmount = 'Enter a valid minimum transaction amount.';
    if (mode === 'Automatic' && !domainIp.trim()) nextErrors.domainIp = 'Whitelisted Domain IP is required.';
    if (mode === 'Automatic' && enablePayinCb && !payinCbUrl.startsWith('http')) {
      nextErrors.payinCbUrl = 'Enter a valid http(s) Payin Callback URL.';
    }
    if (mode === 'Automatic' && enablePayoutCb && !payoutCbUrl.startsWith('http')) {
      nextErrors.payoutCbUrl = 'Enter a valid http(s) Payout Callback URL.';
    }
    if (mode === 'Automatic' && enableVerifyUserCb && !verifyUserCbUrl.startsWith('http')) {
      nextErrors.verifyUserCbUrl = 'Enter a valid http(s) Verify User URL.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      pushToast({ type: 'error', title: 'Validation Error', description: 'Please review highlighted portal fields.' });
      return;
    }

    createPortal({
      name: portalName.trim(),
      domain: `${portalName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.lazerpay.online`,
      mode,
      minTransactionAmount: Number(minAmount),
      currency: 'INR',
      amountEditable,
      whitelistedIp: domainIp.trim(),
      payinCallbackUrl: enablePayinCb ? payinCbUrl.trim() : undefined,
      payoutCallbackUrl: enablePayoutCb ? payoutCbUrl.trim() : undefined,
      verifyUserCallbackUrl: enableVerifyUserCb ? verifyUserCbUrl.trim() : undefined,
      hsmSecurity,
    });

    navigate('/commerce-partner/portal/manage');
  };

  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
      {/* Header matching step_28_shot_4.png */}
      <div className="p-5 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-[var(--color-text-main)]">Add New Portal</h2>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              Configure a new portal for your organization.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="primary"
          icon={<Search className="w-4 h-4" />}
          onClick={() => navigate('/commerce-partner/portal/manage')}
        >
          Manage Portal
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Portal Mode */}
          <div className="lg:col-span-4 flex flex-col gap-3 lg:border-r lg:border-[var(--color-border)] lg:pr-6">
            <div className="flex items-center gap-2 text-[14px] font-bold">
              <SlidersHorizontal className="w-4 h-4 text-[#1d4ed8]" />
              <h3>Portal Mode</h3>
            </div>

            <button
              type="button"
              onClick={() => setMode('Automatic')}
              className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                mode === 'Automatic'
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-[#1d4ed8]'
                  : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] flex items-center justify-center text-[#1d4ed8]">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-[var(--color-text-muted)]">Mode</div>
                  <div className="text-[14px] font-bold">Automatic</div>
                </div>
              </div>
              {mode === 'Automatic' && <CheckCircle2 className="w-5 h-5 text-[#1d4ed8]" />}
            </button>

            <button
              type="button"
              onClick={() => setMode('Manual')}
              className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                mode === 'Manual'
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-[#1d4ed8]'
                  : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[var(--color-border)] flex items-center justify-center text-[#1d4ed8]">
                  <Hand className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-[var(--color-text-muted)]">
                    {mode === 'Manual' ? 'Current Mode' : 'Mode'}
                  </div>
                  <div className="text-[14px] font-bold">Manual</div>
                </div>
              </div>
              {mode === 'Manual' && <CheckCircle2 className="w-5 h-5 text-[#1d4ed8]" />}
            </button>
          </div>

          {/* Right: Domain Configuration */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#1d4ed8]" />
              <h3 className="text-[14px] font-bold">Domain Configuration</h3>
            </div>
            <p className="text-[12px] text-[var(--color-text-muted)] -mt-2">
              Configure the domain details associated with this portal.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Portal Name</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={portalName}
                    onChange={(e) => setPortalName(e.target.value)}
                    placeholder="Enter the portal name"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                  />
                </div>
                {errors.portalName && <p className="text-[11px] text-rose-500 mt-1">{errors.portalName}</p>}
              </div>

              {mode === 'Automatic' && (
                <div>
                  <label className="block text-[12px] font-semibold mb-1.5">Domain IP (Whitelisted)</label>
                  <div className="relative">
                    <Server className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={domainIp}
                      onChange={(e) => setDomainIp(e.target.value)}
                      placeholder="0.0.0.0"
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px] font-mono"
                    />
                  </div>
                  {errors.domainIp && <p className="text-[11px] text-rose-500 mt-1">{errors.domainIp}</p>}
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold mb-1.5">Min Transaction Amount</label>
                <div className="relative flex items-center">
                  <IndianRupee className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3" />
                  <input
                    type="number"
                    value={minAmount}
                    onChange={(e) => setMinAmount(e.target.value)}
                    placeholder="Enter minimum transaction amount"
                    className="w-full h-10 pl-9 pr-14 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[13px]"
                  />
                  <span className="absolute right-3 text-[11px] font-bold text-[var(--color-text-muted)]">INR</span>
                </div>
                {errors.minAmount && <p className="text-[11px] text-rose-500 mt-1">{errors.minAmount}</p>}
              </div>

              {mode === 'Automatic' && (
                <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] cursor-pointer">
                  <div>
                    <div className="text-[12.5px] font-bold">Amount Editable</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">Allow editing the transaction amount</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={amountEditable}
                    onChange={(e) => setAmountEditable(e.target.checked)}
                    className="w-4 h-4 rounded text-[#1d4ed8]"
                  />
                </label>
              )}
            </div>

            {mode === 'Automatic' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-[12.5px] font-bold">Payin Callback URL</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">Get payin status updates on your server</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={enablePayinCb}
                      onChange={(e) => setEnablePayinCb(e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                  {enablePayinCb && (
                    <div className="mt-2">
                      <input
                        type="url"
                        value={payinCbUrl}
                        onChange={(e) => setPayinCbUrl(e.target.value)}
                        placeholder="https://your-server.com/webhook/payin"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
                      />
                      {errors.payinCbUrl && <p className="text-[11px] text-rose-500 mt-1">{errors.payinCbUrl}</p>}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-[12.5px] font-bold">Payout Callback URL</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">Get payout status updates on your server</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={enablePayoutCb}
                      onChange={(e) => setEnablePayoutCb(e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                  {enablePayoutCb && (
                    <div className="mt-2">
                      <input
                        type="url"
                        value={payoutCbUrl}
                        onChange={(e) => setPayoutCbUrl(e.target.value)}
                        placeholder="https://your-server.com/webhook/payout"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
                      />
                      {errors.payoutCbUrl && <p className="text-[11px] text-rose-500 mt-1">{errors.payoutCbUrl}</p>}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-[12.5px] font-bold">Verify User Callback</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">Verify the user on your server before a transaction</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={enableVerifyUserCb}
                      onChange={(e) => setEnableVerifyUserCb(e.target.checked)}
                      className="w-4 h-4 rounded"
                    />
                  </label>
                  {enableVerifyUserCb && (
                    <div className="mt-2">
                      <input
                        type="url"
                        value={verifyUserCbUrl}
                        onChange={(e) => setVerifyUserCbUrl(e.target.value)}
                        placeholder="https://your-server.com/webhook/verify-user"
                        className="w-full h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[12px]"
                      />
                      {errors.verifyUserCbUrl && (
                        <p className="text-[11px] text-rose-500 mt-1">{errors.verifyUserCbUrl}</p>
                      )}
                    </div>
                  )}
                </div>

                <label className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-[#1d4ed8]" />
                    <div>
                      <div className="text-[12.5px] font-bold">Advanced HSM Security</div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">Enable additional HSM security for this portal</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={hsmSecurity}
                    onChange={(e) => setHsmSecurity(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Deploy Bar */}
        <div className="px-5 py-4 border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12.5px] text-[var(--color-text-muted)]">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Configuration is ready to deploy
          </div>
          <div className="flex items-center gap-2.5">
            <Button type="button" variant="secondary" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={handleClear}>
              Clear
            </Button>
            <Button type="submit" variant="primary" icon={<Check className="w-4 h-4" />}>
              Create Portal
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
