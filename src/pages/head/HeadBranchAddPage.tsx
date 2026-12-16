import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Store } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';

export const HeadBranchAddPage: React.FC = () => {
  const { activeAccount, addBranch, pushToast } = usePartner();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [accountStatus, setAccountStatus] = useState(true);
  const [creditAllowed, setCreditAllowed] = useState(true);
  const [payoutAllowed, setPayoutAllowed] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [p2pEnabled, setP2pEnabled] = useState(true);
  const [p2aEnabled, setP2aEnabled] = useState(false);
  const [p2pPayin, setP2pPayin] = useState('0');
  const [p2pPayout, setP2pPayout] = useState('0');
  const [p2pFtt, setP2pFtt] = useState('0');
  const [p2aPayin, setP2aPayin] = useState('0');
  const [p2aPayout, setP2aPayout] = useState('0');
  const [p2aFtt, setP2aFtt] = useState('0');

  const max = activeAccount.rates;

  const handleClear = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setP2pPayin('0');
    setP2pPayout('0');
    setP2pFtt('0');
    setP2aPayin('0');
    setP2aPayout('0');
    setP2aFtt('0');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      pushToast({ type: 'error', title: 'Missing Fields', description: 'Fill Full Name, User Email, and User Password.' });
      return;
    }
    addBranch({
      fullName: fullName.trim(),
      email: email.trim(),
      status: accountStatus ? 'Active' : 'Inactive',
      creditRequestAllowed: creditAllowed,
      payoutAllowed,
      p2pEnabled,
      p2aEnabled,
      rates: {
        p2pPayin: Number(p2pPayin) || 0,
        p2pPayout: Number(p2pPayout) || 0,
        p2pFtt: Number(p2pFtt) || 0,
        p2aPayin: Number(p2aPayin) || 0,
        p2aPayout: Number(p2aPayout) || 0,
        p2aFtt: Number(p2aFtt) || 0,
      },
    });
    navigate('/head/branch/manage');
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1140px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Create New Branch</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">Add a new branch with commission rates</p>
        </div>
        <Button type="button" variant="primary" onClick={() => navigate('/head/branch/manage')} className="rounded-xl h-10 px-4">
          <span>View All Branches</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#1d4ed8] flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[14.5px] font-bold text-[var(--color-text-main)]">Branch Information</div>
            <div className="text-[11.5px] text-[var(--color-text-muted)]">Access toggles and login configuration</div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter branch full name"
              className="w-full h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { label: 'Account Status', val: accountStatus, set: setAccountStatus },
              { label: 'Credit Request Allowed', val: creditAllowed, set: setCreditAllowed },
              { label: 'Payout', val: payoutAllowed, set: setPayoutAllowed },
            ].map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3.5 flex items-center justify-between"
              >
                <span className="text-[13px] font-bold">{t.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={t.val}
                  onClick={() => t.set(!t.val)}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                    t.val ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white" />
                </button>
              </div>
            ))}
          </div>

          <div>
            <div className="text-[14px] font-bold text-[var(--color-text-main)] mb-3">Additional Information</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">User Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="branch@example.com"
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">User Password *</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-10 px-3.5 pr-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-[14px] font-bold text-[var(--color-text-main)] mb-3">Commission settings</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {[
                { label: 'P2P', val: p2pEnabled, set: setP2pEnabled },
                { label: 'P2A', val: p2aEnabled, set: setP2aEnabled },
              ].map((t) => (
                <div
                  key={t.label}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3.5 flex items-center justify-between"
                >
                  <span className="text-[13px] font-bold">{t.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={t.val}
                    onClick={() => t.set(!t.val)}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                      t.val ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Payin %', val: p2pPayin, set: setP2pPayin, cap: max.p2pPayin },
                { label: 'Payout %', val: p2pPayout, set: setP2pPayout, cap: max.p2pPayout },
                { label: 'FTT %', val: p2pFtt, set: setP2pFtt, cap: max.p2pFtt },
                { label: 'P2A Payin %', val: p2aPayin, set: setP2aPayin, cap: max.p2aPayin },
                { label: 'P2A Payout %', val: p2aPayout, set: setP2aPayout, cap: max.p2aPayout },
                { label: 'P2A FTT %', val: p2aFtt, set: setP2aFtt, cap: max.p2aFtt },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[12px] font-semibold mb-1">{f.label}</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                  />
                  <div className="text-[11px] font-semibold text-[#1d4ed8] mt-1">Max {f.cap}%</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={handleClear}>Clear All</Button>
            <Button type="submit" variant="primary">Create</Button>
          </div>
        </div>
      </form>
    </div>
  );
};
