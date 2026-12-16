import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, User } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Button } from '../../components/common/Button';

export const ChiefManagerAddPage: React.FC = () => {
  const { activeAccount, addChiefManager, pushToast } = usePartner();
  const navigate = useNavigate();

  const [userName, setUserName] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const [accountStatus, setAccountStatus] = useState(true);
  const [creditRequests, setCreditRequests] = useState(true);
  const [payoutEnabled, setPayoutEnabled] = useState(true);
  const [p2pEnabled, setP2pEnabled] = useState(true);
  const [p2aEnabled, setP2aEnabled] = useState(true);

  const [p2pPayin, setP2pPayin] = useState('0');
  const [p2pPayout, setP2pPayout] = useState('0');
  const [p2pFtt, setP2pFtt] = useState('0');
  const [p2aPayin, setP2aPayin] = useState('0');
  const [p2aPayout, setP2aPayout] = useState('0');
  const [p2aFtt, setP2aFtt] = useState('0');

  const max = activeAccount.rates;

  const handleClear = () => {
    setUserName('');
    setAdditionalInfo('');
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
    if (!userName.trim() || !email.trim() || !password.trim()) {
      pushToast({ type: 'error', title: 'Missing Fields', description: 'Fill User Name, Email, and Password.' });
      return;
    }
    addChiefManager({
      name: userName.trim(),
      email: email.trim(),
      additionalInfo: additionalInfo.trim(),
      status: accountStatus ? 'Active' : 'Inactive',
      creditRequests,
      payoutEnabled,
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
    navigate('/chief/manager/manage');
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1140px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">Create New Manager</h1>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Add Manager with compart permissions and commission rates
          </p>
        </div>
        <Button type="button" variant="primary" onClick={() => navigate('/chief/manager/manage')} className="rounded-xl h-10 px-4">
          <ArrowRight className="w-4 h-4" />
          <span>View Manager</span>
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-center gap-3">
          <User className="w-4 h-4 text-[#1d4ed8]" />
          <div>
            <div className="text-[14.5px] font-bold text-[var(--color-text-main)]">Manager Information</div>
            <div className="text-[11.5px] text-[var(--color-text-muted)]">
              Configure manager account details and permissions
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">
                User Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Manager's User name"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Additional Info</label>
              <input
                type="text"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Additional notes about this manager..."
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
              />
            </div>
          </div>

          <div>
            <div className="text-[14px] font-bold text-[var(--color-text-main)]">Login Credentials</div>
            <div className="text-[11.5px] text-[#1d4ed8] mb-3">Set email and password for manager access</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  User Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1.5">
                  Password <span className="text-rose-500">*</span>
                </label>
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

          {/* Access & Features */}
          <div>
            <div className="text-[14px] font-bold text-[var(--color-text-main)]">Access &amp; Features</div>
            <div className="text-[11.5px] text-[#1d4ed8] mb-3">Turn features on or off for this manager</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Account Status', desc: 'Allow this manager to log in', val: accountStatus, set: setAccountStatus },
                { label: 'Credit Requests', desc: 'Allow credit requests', val: creditRequests, set: setCreditRequests },
                { label: 'Payout', desc: 'Allow payouts', val: payoutEnabled, set: setPayoutEnabled },
                { label: 'P2P', desc: 'Enable P2P commissions', val: p2pEnabled, set: setP2pEnabled },
                { label: 'P2A', desc: 'Enable P2A commissions', val: p2aEnabled, set: setP2aEnabled },
              ].map((t) => (
                <div
                  key={t.label}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[13px] font-bold text-[var(--color-text-main)]">{t.label}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">{t.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={t.val}
                    onClick={() => t.set(!t.val)}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors inline-flex items-center shrink-0 ${
                      t.val ? 'bg-[#1d4ed8] justify-end' : 'bg-slate-300 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Commission Rates */}
          <div>
            <div className="text-[14px] font-bold text-[var(--color-text-main)]">Commission Rates</div>
            <div className="text-[11.5px] text-[#1d4ed8] mb-3">
              All rates are required, whether or not the feature is on
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {[
                { label: 'P2P Payin % *', val: p2pPayin, set: setP2pPayin, cap: max.p2pPayin },
                { label: 'P2P Payout % *', val: p2pPayout, set: setP2pPayout, cap: max.p2pPayout },
                { label: 'P2P FTT % *', val: p2pFtt, set: setP2pFtt, cap: max.p2pFtt },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[12px] font-semibold mb-1">{f.label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-10 px-3 pr-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[var(--color-text-muted)]">%</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#1d4ed8] mt-1">Max {f.cap}%</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'P2A Payin % *', val: p2aPayin, set: setP2aPayin, cap: max.p2aPayin },
                { label: 'P2A Payout % *', val: p2aPayout, set: setP2aPayout, cap: max.p2aPayout },
                { label: 'P2A FTT % *', val: p2aFtt, set: setP2aFtt, cap: max.p2aFtt },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-[12px] font-semibold mb-1">{f.label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full h-10 px-3 pr-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[13px]"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[var(--color-text-muted)]">%</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#1d4ed8] mt-1">Max {f.cap}%</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={handleClear}>Clear</Button>
            <Button type="submit" variant="primary">Create</Button>
          </div>
        </div>
      </form>
    </div>
  );
};
