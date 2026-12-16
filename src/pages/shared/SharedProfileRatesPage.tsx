import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  Percent,
  Phone,
  Receipt,
  RefreshCw,
  Star,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const SharedProfileRatesPage: React.FC = () => {
  const { activeAccount, pushToast } = usePartner();
  const [pwdOpen, setPwdOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const r = activeAccount.rates;

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || newPwd.length < 6 || newPwd !== confirmPwd) {
      pushToast({
        type: 'error',
        title: 'Invalid Password Input',
        description: 'Ensure new password is 6+ chars and confirmation matches.',
      });
      return;
    }
    setPwdOpen(false);
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    pushToast({
      type: 'success',
      title: 'Password Updated',
      description: `Credentials updated for ${activeAccount.email} in demo mode.`,
    });
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1240px]">
      {/* Profile Banner Card matching step_154_shot_3_chief_profile.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <div className="relative w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-[24px] font-bold text-[#1e293b] dark:text-blue-100 shrink-0">
              <span>{activeAccount.initials}</span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white absolute top-3 right-3" />
              <button
                type="button"
                onClick={() => pushToast({ type: 'info', title: 'Avatar Ready', description: 'Profile photo upload preview active.' })}
                aria-label="Update profile photo"
                className="w-8 h-8 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center absolute -bottom-1 -right-1 shadow-md hover:bg-[#1e40af]"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="text-[12px] font-medium text-[var(--color-text-muted)]">
                Entity Management <span className="mx-1.5">&gt;</span>{' '}
                <span className="text-[var(--color-text-main)] font-semibold">Profile & Rates</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 mt-1">
                <h1 className="text-[24px] font-bold text-[var(--color-text-main)]">{activeAccount.name}</h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
              <div className="text-[12.5px] text-[var(--color-text-muted)] mt-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Operational Mode:</span>
                <strong className="text-[var(--color-text-main)]">P2P &amp; P2A</strong>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={() => setPwdOpen(true)}
            className="rounded-xl px-4 h-10 shrink-0"
          >
            <Lock className="w-4 h-4" />
            <span>Update Password</span>
          </Button>
        </div>
      </div>

      {/* Main 2-col layout matching screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Financial Overview & Rates */}
        <div className="lg:col-span-8 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6 shadow-card flex flex-col gap-5">
          <div className="flex items-center gap-2 text-[16px] font-bold text-[var(--color-text-main)]">
            <Percent className="w-4 h-4 text-[#1d4ed8]" />
            <h2>Financial Overview &amp; Rates</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Balance
                </div>
                <div className="text-[20px] font-bold text-[var(--color-text-main)] tabular-nums mt-1.5">
                  {activeAccount.metrics.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <Wallet className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Rewards
                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-[#1d4ed8] text-[9.5px] normal-case font-semibold">
                    Points
                  </span>
                </div>
                <div className="text-[20px] font-bold text-[var(--color-text-main)] tabular-nums mt-1.5">
                  {activeAccount.metrics.royalty.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <Star className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Conversion
                </div>
                <div className="text-[20px] font-bold text-[var(--color-text-main)] tabular-nums mt-1.5">1.00</div>
              </div>
              <RefreshCw className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>
          </div>

          <div className="text-[11.5px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] pt-1">
            Global Percentages &amp; Rates
          </div>

          <div className="rounded-xl border border-[var(--color-border)] p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-[var(--color-text-main)]">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              P2P Rates
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'P2P PAYIN', val: r.p2pPayin, icon: <ArrowDownLeft className="w-4 h-4 text-[var(--color-text-muted)]" /> },
                { label: 'P2P PAYOUT', val: r.p2pPayout, icon: <ArrowUpRight className="w-4 h-4 text-[var(--color-text-muted)]" /> },
                { label: 'P2P FTT', val: r.p2pFtt, icon: <Receipt className="w-4 h-4 text-[var(--color-text-muted)]" /> },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3.5 flex items-start justify-between">
                  <div>
                    <div className="text-[10.5px] font-bold text-[var(--color-text-muted)]">{item.label}</div>
                    <div className="text-[18px] font-bold text-[var(--color-text-main)] mt-1 tabular-nums">
                      {item.val.toFixed(2)}%
                    </div>
                  </div>
                  {item.icon}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-[#1d4ed8]">
              <span className="w-2 h-2 rounded-full bg-[#1d4ed8]" />
              P2A Rates
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'P2A PAYIN', val: r.p2aPayin, icon: <ArrowDownLeft className="w-4 h-4 text-[#1d4ed8]" /> },
                { label: 'P2A PAYOUT', val: r.p2aPayout, icon: <ArrowUpRight className="w-4 h-4 text-[#1d4ed8]" /> },
                { label: 'P2A FTT', val: r.p2aFtt, icon: <Receipt className="w-4 h-4 text-[#1d4ed8]" /> },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3.5 flex items-start justify-between">
                  <div>
                    <div className="text-[10.5px] font-bold text-[#1d4ed8]">{item.label}</div>
                    <div className="text-[18px] font-bold text-[var(--color-text-main)] mt-1 tabular-nums">
                      {item.val.toFixed(2)}%
                    </div>
                  </div>
                  {item.icon}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Information & Account Capabilities */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col gap-4">
            <h3 className="text-[15px] font-bold text-[var(--color-text-main)]">Contact Information</h3>
            <div className="flex items-center gap-3 text-[13px]">
              <div className="w-9 h-9 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-center">
                <Mail className="w-4 h-4 text-[#1d4ed8]" />
              </div>
              <div>
                <div className="text-[11px] text-[var(--color-text-muted)]">Email Address</div>
                <div className="font-semibold text-[var(--color-text-main)]">{activeAccount.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[13px]">
              <div className="w-9 h-9 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-center">
                <Phone className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-[11px] text-[var(--color-text-muted)]">Phone</div>
                <div className="font-semibold text-[var(--color-text-main)]">+91 98765 43210</div>
              </div>
            </div>
            <div className="pt-2 border-t border-[var(--color-border)] text-[11.5px] text-[var(--color-text-muted)]">
              Last Active: <span className="font-semibold text-[var(--color-text-main)]">16 Dec 2026, 12:15 pm</span>
            </div>
          </div>

          <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 shadow-card flex flex-col gap-3">
            <h3 className="text-[15px] font-bold text-[var(--color-text-main)]">Account Capabilities</h3>
            <div className="flex items-center justify-between text-[13px] py-1">
              <span className="text-[var(--color-text-muted)]">Entity Name</span>
              <span className="font-bold text-[var(--color-text-main)]">{activeAccount.name}</span>
            </div>
            {['P2P Processing', 'P2A API Mode', 'Payout Disbursements'].map((cap) => (
              <div key={cap} className="flex items-center justify-between text-[13px] py-1">
                <span className="text-[var(--color-text-muted)]">{cap}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Enabled
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={pwdOpen} onClose={() => setPwdOpen(false)} title="Update Password" subtitle={`Change password for ${activeAccount.email}`}>
        <form onSubmit={handlePasswordUpdate} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1">Current Password *</label>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder="Enter current password"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1">New Password *</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text-main)] mb-1">Confirm New Password *</label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPwdOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Password</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
