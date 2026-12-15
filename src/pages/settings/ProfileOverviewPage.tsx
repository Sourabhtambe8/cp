import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Camera,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  LayoutGrid,
  Lock,
  Mail,
  Percent,
  RotateCcw,
  Server,
  Shield,
  SlidersHorizontal,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency } from '../../utils/formatters';

type ProfileTab = 'overview' | 'rates' | 'capabilities' | 'currencies' | 'portals' | 'domains';

export const ProfileOverviewPage: React.FC = () => {
  const {
    partnerName,
    partnerEmail,
    metrics,
    portals,
    users,
    currencies,
    transactions,
    darkMode,
    toggleDarkMode,
    resetDemoData,
    pushToast,
  } = usePartner();

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [domains, setDomains] = useState<string[]>([
    'lazerpay.online',
    'alpha-pay.demo-cp.in',
    'nova-checkout.demo-cp.in',
    'zenith-digital.demo-cp.in',
  ]);
  const [newDomain, setNewDomain] = useState('');

  const enabledCurrencies = useMemo(() => currencies.filter((c) => c.enabled), [currencies]);
  const totalLimit = useMemo(() => portals.reduce((sum, p) => sum + p.currentLimit, 0), [portals]);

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
    pushToast({ type: 'success', title: 'Password Updated', description: 'Your account password has been updated.' });
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newDomain.trim().toLowerCase().replace(/^https?:\/\//, '');
    if (!cleaned || !cleaned.includes('.')) {
      pushToast({ type: 'error', title: 'Invalid Domain', description: 'Enter a valid domain such as pay.example.in' });
      return;
    }
    if (!domains.includes(cleaned)) {
      setDomains((prev) => [cleaned, ...prev]);
      pushToast({ type: 'success', title: 'Domain Whitelisted', description: `${cleaned} added to partner whitelist.` });
    }
    setNewDomain('');
  };

  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'rates', label: 'Rates', icon: <Percent className="w-4 h-4" /> },
    { id: 'capabilities', label: 'Capabilities', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'currencies', label: 'Currencies', icon: <Coins className="w-4 h-4" /> },
    { id: 'portals', label: 'Portal Names', icon: <Globe className="w-4 h-4" /> },
    { id: 'domains', label: 'Domains', icon: <Server className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Top Profile Banner matching step_63_shot_1.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full bg-indigo-100/90 dark:bg-indigo-950/60 text-[#1d4ed8] dark:text-indigo-300 text-[20px] font-extrabold flex items-center justify-center shrink-0">
            DE
            <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute top-0.5 right-0.5" />
            <button
              type="button"
              aria-label="Edit entity avatar"
              onClick={() => pushToast({ type: 'info', title: 'Avatar Updated', description: 'Demo avatar preview is active.' })}
              className="w-6 h-6 rounded-full bg-[#1d4ed8] text-white flex items-center justify-center absolute -bottom-0.5 -right-0.5 ring-2 ring-white dark:ring-slate-900 hover:bg-[#1e40af]"
            >
              <Camera className="w-3 h-3" />
            </button>
          </div>

          <div>
            <div className="text-[11.5px] text-[var(--color-text-muted)] font-medium">
              Entity Management &gt; <span className="text-[var(--color-text-main)] font-semibold">Overview</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
              <h1 className="text-[22px] font-bold text-[var(--color-text-main)]">{partnerName}</h1>
              <Badge tone="success" dot>
                Active
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--color-text-muted)] mt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Parent Currency: <strong className="text-[var(--color-text-main)]">INR</strong>
              </span>
              <span>
                Rate: <strong className="text-[var(--color-text-main)]">1</strong>
              </span>
              <span>
                Email: <strong className="text-[var(--color-text-main)]">{partnerEmail || 'No email provided'}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={resetDemoData}
          >
            Reset Demo
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<Lock className="w-4 h-4" />}
            onClick={() => setPasswordModalOpen(true)}
          >
            Update Password
          </Button>
        </div>
      </div>

      {/* 6 Horizontal Tabs matching step_63_shot_1.png */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card px-3 py-2 flex items-center gap-2 overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-[#1d4ed8] dark:text-indigo-300 font-bold'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] hover:bg-[var(--color-hover)]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Financial Overview & Metrics + Entity Activity */}
          <div className="lg:col-span-7 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-5">
            <div className="flex items-center gap-2.5 text-[15px] font-bold">
              <Wallet className="w-4 h-4 text-[#1d4ed8]" />
              <h2>Financial Overview &amp; Metrics</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                  <span>Current Balance</span>
                  <Wallet className="w-4 h-4 text-[#1d4ed8]" />
                </div>
                <div className="text-[20px] font-extrabold tabular-nums mt-2">
                  {formatCurrency(metrics.balance, 'INR')}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                  <span>Parent Currency</span>
                  <Coins className="w-4 h-4 text-[var(--color-text-muted)]" />
                </div>
                <div className="text-[20px] font-extrabold mt-2">INR</div>
              </div>

              <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                  <span>Parent Rate</span>
                  <ArrowLeftRight className="w-4 h-4 text-[var(--color-text-muted)]" />
                </div>
                <div className="text-[20px] font-extrabold mt-2">1</div>
              </div>
            </div>

            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              Entity Activity &amp; Counts
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8] mb-3">
                • Infrastructure &amp; Access
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <span>Users</span>
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="text-[18px] font-extrabold mt-1.5">{users.length}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <span>Portals</span>
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="text-[18px] font-extrabold mt-1.5">{portals.length}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <span>Currencies</span>
                    <Coins className="w-4 h-4" />
                  </div>
                  <div className="text-[18px] font-extrabold mt-1.5">{enabledCurrencies.length}</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8] mb-3">
                • Transaction Activity
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <span>Payins</span>
                    <Wallet className="w-4 h-4 text-[#1d4ed8]" />
                  </div>
                  <div className="text-[18px] font-extrabold text-[#1d4ed8] mt-1.5">
                    {transactions.filter((t) => t.type === 'PAYIN').length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)]">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--color-text-muted)]">
                    <span>FTT</span>
                    <ArrowLeftRight className="w-4 h-4 text-[#1d4ed8]" />
                  </div>
                  <div className="text-[18px] font-extrabold text-[#1d4ed8] mt-1.5">
                    {transactions.filter((t) => t.type === 'PAYOUT').length}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Account & Contact Information + Access & Configuration */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
              <div className="flex items-center gap-2.5 text-[15px] font-bold mb-4">
                <User className="w-4 h-4 text-[#1d4ed8]" />
                <h2>Account &amp; Contact Information</h2>
              </div>
              <div className="divide-y divide-[var(--color-border)] text-[13px]">
                <div className="py-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                    <User className="w-4 h-4" /> Username
                  </span>
                  <span className="font-bold">{partnerName}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                    <Mail className="w-4 h-4" /> Email
                  </span>
                  <span className="font-semibold">{partnerEmail || '—'}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                    <Globe className="w-4 h-4" /> Portal Count
                  </span>
                  <span className="font-bold">{portals.length}</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                    <Shield className="w-4 h-4" /> Available Limit
                  </span>
                  <span className="font-bold tabular-nums">₹{totalLimit.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-[15px] font-bold mb-1">
                <Shield className="w-4 h-4 text-[#1d4ed8]" />
                <h2>Access &amp; Configuration</h2>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                  <Lock className="w-4 h-4" /> Currency Edit Access
                </span>
                <span className="font-bold">OWNER</span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <Clock className="w-4 h-4" /> Payin Allot Times
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 font-bold text-[12px]">15</span>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <FileText className="w-4 h-4" /> Form Valid Times
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 font-bold text-[12px]">30</span>
              </div>

              <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Account Status
                </span>
                <Badge tone="success" dot>
                  Active
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'P2P Channel Rates', subtitle: 'Peer-to-peer UPI, IMPS & Bank Transfer margins', payin: '1.5%', payout: '1.0%', ftt: '0.8%' },
            { title: 'PA (Payment Aggregator) Rates', subtitle: 'Automated nodal & gateway settlement margins', payin: '1.8%', payout: '1.2%', ftt: '1.0%' },
          ].map((block) => (
            <div key={block.title} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
              <h2 className="text-[15px] font-bold">{block.title}</h2>
              <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">{block.subtitle}</p>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Payin</div>
                  <div className="text-[20px] font-extrabold text-emerald-600 mt-1">{block.payin}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">Payout</div>
                  <div className="text-[20px] font-extrabold text-rose-600 mt-1">{block.payout}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)]">
                  <div className="text-[11px] font-bold uppercase text-[var(--color-text-muted)]">FTT</div>
                  <div className="text-[20px] font-extrabold text-[#1d4ed8] mt-1">{block.ftt}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'capabilities' && (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
          <h2 className="text-[15px] font-bold mb-4">Partner Capabilities &amp; Rails</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Chat System', value: 'Enabled', tone: 'success' as const },
              { label: 'P2P Processing', value: 'Yes', tone: 'success' as const },
              { label: 'PA Gateway', value: 'Yes', tone: 'success' as const },
              { label: 'Theme Preference', value: darkMode ? 'Dark Mode' : 'Light Mode', tone: 'info' as const },
            ].map((cap) => (
              <div key={cap.label} className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between">
                <span className="text-[13px] font-semibold">{cap.label}</span>
                <Badge tone={cap.tone}>{cap.value}</Badge>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Button size="sm" variant="secondary" onClick={toggleDarkMode}>
              Toggle {darkMode ? 'Light' : 'Dark'} Mode
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'currencies' && (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold">Currencies ({currencies.length})</h2>
            <Link to="/commerce-partner/currency-allotment" className="text-[12.5px] font-bold text-[#1d4ed8] hover:underline">
              Manage Currencies →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {currencies.map((c) => (
              <div key={c.id} className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[15px]">{c.currency} ({c.symbol})</span>
                  <Badge tone={c.enabled ? 'success' : 'neutral'}>{c.enabled ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="text-[12px] text-[var(--color-text-muted)]">{c.currencyName}</div>
                <div className="flex justify-between text-[12px] pt-1 border-t border-[var(--color-border)]">
                  <span>Payin Fee: <strong>{c.payinFeePct}%</strong></span>
                  <span>Payout Fee: <strong>{c.payoutFeePct}%</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'portals' && (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-bold">Portal Names ({portals.length})</h2>
            <Link to="/commerce-partner/portal/manage" className="text-[12.5px] font-bold text-[#1d4ed8] hover:underline">
              Manage Portal →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {portals.map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[13.5px]">{p.name}</div>
                  <div className="text-[11px] font-mono text-[var(--color-text-muted)]">{p.domain}</div>
                </div>
                <Badge tone={p.status === 'Active' ? 'success' : 'neutral'}>{p.mode}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'domains' && (
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-[15px] font-bold">Domains ({domains.length})</h2>
            <form onSubmit={handleAddDomain} className="flex items-center gap-2">
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="checkout.example.in"
                className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] text-[12.5px]"
              />
              <Button type="submit" size="sm" variant="primary">
                Add Domain
              </Button>
            </form>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {domains.map((dom) => (
              <div key={dom} className="p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold">{dom}</span>
                <Badge tone="success">Whitelisted</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Change Password Modal matching step_65_shot_1.png */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password"
        subtitle="Update your account password"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handlePasswordChange} className="flex flex-col gap-3.5 text-[13px]">
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPw ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
                className="w-full h-10 pl-3 pr-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((s) => !s)}
                aria-label="Toggle current password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              >
                {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1.5">New Password</label>
            <div className="relative">
              <input
                type={showNewPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Enter new password"
                className="w-full h-10 pl-3 pr-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              />
              <button
                type="button"
                onClick={() => setShowNewPw((s) => !s)}
                aria-label="Toggle new password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              >
                {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirmPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Confirm new password"
                className="w-full h-10 pl-3 pr-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((s) => !s)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              >
                {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-2 pt-3 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<KeyRound className="w-3.5 h-3.5" />}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
