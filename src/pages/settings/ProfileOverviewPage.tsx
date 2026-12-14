import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  Landmark,
  Mail,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CopyButton } from '../../components/common/CopyButton';
import { Modal } from '../../components/common/Modal';
import { formatCurrency } from '../../utils/formatters';

export const ProfileOverviewPage: React.FC = () => {
  const { partnerName, partnerRole, partnerEmail, metrics, darkMode, toggleDarkMode, resetDemoData, pushToast } =
    usePartner();

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || newPw.length < 6 || newPw !== confirmPw) {
      pushToast({
        type: 'error',
        title: 'Validation Error',
        description: 'New password must be at least 6 characters and match confirmation.',
      });
      return;
    }
    setPasswordModalOpen(false);
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    pushToast({ type: 'success', title: 'Password Updated', description: 'Your partner credentials were updated.' });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Profile Hero Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1d4ed8] text-white text-[22px] font-extrabold flex items-center justify-center shadow-sm">
            DC
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[20px] font-bold text-[var(--color-text-main)]">{partnerName}</h1>
              <Badge tone="success" dot>
                Verified Partner
              </Badge>
              <Badge tone="purple">{partnerRole}</Badge>
            </div>
            <div className="text-[12.5px] text-[var(--color-text-muted)] mt-1 flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> {partnerEmail}
              </span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Partner ID: <strong>CP-IN-2026-0091</strong>
                <CopyButton value="CP-IN-2026-0091" />
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" icon={<KeyRound className="w-4 h-4" />} onClick={() => setPasswordModalOpen(true)}>
            Change Password
          </Button>
          <Button variant="secondary" icon={<RotateCcw className="w-4 h-4" />} onClick={resetDemoData}>
            Reset Demo Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Business & KYC */}
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <Building2 className="w-4 h-4 text-[#1d4ed8]" />
            <h2>Partner &amp; KYC Details</h2>
          </div>
          <div className="text-[12.5px] flex flex-col gap-2.5">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Legal Entity</span>
              <span className="font-semibold">LazerPay Demo Commerce Pvt Ltd</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Operating Region</span>
              <span className="font-semibold">India (IST) · Multi-Rail</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Settlement Cycle</span>
              <span className="font-semibold text-emerald-600">T+1 Business Day</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Available Balance</span>
              <span className="font-extrabold tabular-nums">{formatCurrency(metrics.balance, 'INR')}</span>
            </div>
          </div>
        </div>

        {/* Settlement Bank & UPI */}
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <Landmark className="w-4 h-4 text-[#0d9488]" />
            <h2>Settlement Accounts</h2>
          </div>
          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[12px]">
            <div className="flex items-center justify-between font-bold">
              <span>HDFC Corporate Current</span>
              <Badge tone="success">Primary</Badge>
            </div>
            <div className="font-mono text-[11.5px] text-[var(--color-text-muted)] mt-1">
              HDFC0001204 · ****9281
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] text-[12px]">
            <div className="flex items-center justify-between font-bold">
              <span className="inline-flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" /> Partner UPI VPA
              </span>
              <CopyButton value="democp.settlement@hdfcbank" />
            </div>
            <div className="font-mono text-[11.5px] text-[var(--color-text-muted)] mt-1">
              democp.settlement@hdfcbank
            </div>
          </div>
        </div>

        {/* Security & Preferences */}
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <ShieldCheck className="w-4 h-4 text-[#1d4ed8]" />
            <h2>Security &amp; Preferences</h2>
          </div>

          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[12.5px]">
            <div>
              <div className="font-bold">Two-Factor Auth (2FA)</div>
              <div className="text-[11px] text-[var(--color-text-muted)]">Authenticator TOTP active</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setTwoFactorEnabled((v) => !v);
                pushToast({
                  type: 'info',
                  title: !twoFactorEnabled ? '2FA Enabled' : '2FA Disabled',
                });
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                twoFactorEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[12.5px]">
            <div>
              <div className="font-bold">Interface Theme</div>
              <div className="text-[11px] text-[var(--color-text-muted)]">Switch Light or Dark workspace</div>
            </div>
            <Button size="xs" variant="secondary" onClick={toggleDarkMode}>
              {darkMode ? 'Dark Mode' : 'Light Mode'}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-emerald-700 dark:text-emerald-300 mt-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Enterprise-grade session protection active.</span>
          </div>
        </div>
      </div>

      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Account Password"
        subtitle="Update your Commerce Partner portal password"
      >
        <form onSubmit={handlePasswordChange} className="flex flex-col gap-3 text-[13px]">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Current Password</label>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">New Password</label>
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
            />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
