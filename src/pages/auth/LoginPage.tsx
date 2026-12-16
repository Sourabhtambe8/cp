import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Landmark,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Tag,
  Target,
  Timer,
  User,
  Wallet,
  Zap,
} from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { usePartner } from '../../services/partnerStore';

const OFFERS = [
  {
    title: 'Higher Rewards',
    desc: 'Earn higher rewards on every eligible transaction you process.',
    icon: <Zap className="w-5 h-5 text-[#0d9488]" />,
    detail: 'Process 50+ verified Pay-Ins per week to unlock tiered commission boosts up to +0.25% on INR and USDT rails.',
  },
  {
    title: 'Instant Statements',
    desc: 'Get settlements in T+1 business days.',
    icon: <Timer className="w-5 h-5 text-[#0d9488]" />,
    detail: 'Automated portal-wise opening/closing balance statements with CSV & JSON downloads available anytime under Reports.',
  },
  {
    title: 'Cashback Bonus',
    desc: 'Unlock cashback on every milestone you hit this month.',
    icon: <Target className="w-5 h-5 text-[#0d9488]" />,
    detail: 'Reach ₹5,00,000 monthly settlement volume to receive instant royalty credits directly into your partner balance.',
  },
  {
    title: 'Referral Rewards',
    desc: 'Invite and earn rewards for every successful referral.',
    icon: <Tag className="w-5 h-5 text-[#0d9488]" />,
    detail: 'Share your partner referral code and earn recurring royalty shares on settled volume from onboarded sub-merchants.',
  },
];

const GUIDES = [
  {
    title: 'How to Register',
    icon: <FileText className="w-4 h-4 text-[#0d9488]" />,
    summary: 'Commerce Partner onboarding requires KYC verification, whitelisted server IP, and bank/UPI nodal settlement mapping.',
  },
  {
    title: 'Add Inventory',
    icon: <Landmark className="w-4 h-4 text-[#0d9488]" />,
    summary: 'Add merchant UPI VPAs, IMPS/NEFT nodal accounts, or TRC20 treasury addresses under Portal Management & Balance Report.',
  },
  {
    title: 'How Account Work',
    icon: <Wallet className="w-4 h-4 text-[#0d9488]" />,
    summary: 'Monitor Live Status, resolve hold threads in Chat System, resend failed webhooks, and track net closing balances.',
  },
];

export const LoginPage: React.FC = () => {
  const { login, pushToast } = usePartner();
  const navigate = useNavigate();

  const [email, setEmail] = useState('cp@demo.com');
  const [password, setPassword] = useState('121212');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [offerIdx, setOfferIdx] = useState(0);
  const [activeGuide, setActiveGuide] = useState<(typeof GUIDES)[number] | null>(null);
  const [activeOffer, setActiveOffer] = useState<(typeof OFFERS)[number] | null>(null);
  const [showTutorialVideo, setShowTutorialVideo] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid partner email address.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    const res = login(email.trim(), password);
    if (!res.ok) {
      setError(res.error || 'Incorrect email or password');
      return;
    }
    setError('');
    navigate(res.route);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col">
      {/* Minimal Header matching step_6_shot_1.png */}
      <header className="h-[68px] bg-white border-b border-slate-200/80 flex items-center justify-center px-4">
        <Link to="/login" aria-label="Lazer Pay home">
          <Logo variant="login" />
        </Link>
      </header>

      <main className="flex-1 w-full max-w-[960px] mx-auto px-4 py-8 flex flex-col gap-10">
        {/* Login Card */}
        <section className="bg-white rounded-[20px] border border-slate-200/80 shadow-sm p-6 sm:p-10">
          <div className="text-center text-[13px] font-bold text-[#0d9488] mb-3">Login</div>
          <h1 className="text-[26px] font-bold text-[#0f172a] tracking-tight">Welcome Back!</h1>
          <p className="text-[14px] text-slate-500 mt-1">Login to access your Account</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 font-medium">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f5f6f8] border border-slate-200 text-[13.5px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#f5f6f8] border border-slate-200 text-[13.5px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#0d9488] focus:ring-[#0d9488]"
                />
                Remember Me
              </label>
              <Link to="/forgot-password" className="font-semibold text-[#0d9488] hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#068476] hover:bg-[#056d61] text-white text-[14px] font-bold transition-colors shadow-sm"
            >
              Login
            </button>

            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-[11.5px] font-semibold text-slate-400">OR</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <p className="text-center text-[13px] text-slate-600">
              Registration is <span className="font-bold text-rose-500">temporarily closed.</span>
            </p>

            <div className="p-3.5 rounded-xl bg-[#ebf7f5] border border-[#cdeae5] text-center text-[12.5px] font-medium text-[#0f766e] flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              Your account is protected with enterprise-grade security.
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 text-center mb-2">
                Demo Portal Quick Access (Password: 121212)
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {[
                  { label: 'Commerce Partner', email: 'cp@demo.com' },
                  { label: 'Chief (Demo CC)', email: 'cc@demo.com' },
                  { label: 'Chief (CC Test)', email: 'cctest@gmail.com' },
                  { label: 'Head (Demo Head)', email: 'hd@demo.com' },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('121212');
                      setError('');
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold transition-colors ${
                      email.toLowerCase() === acc.email
                        ? 'bg-[#0d9488] text-white border-[#0d9488]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {acc.label}: {acc.email}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </section>

        {/* Learn with Tutorial */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Play className="w-5 h-5 text-[#0d9488]" />
            <h2 className="text-[19px] font-bold text-slate-900">Learn with Tutorial</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div
              onClick={() => setShowTutorialVideo(true)}
              className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-teal-100 via-emerald-50 to-sky-100 border border-teal-200/70 p-6 min-h-[210px] flex flex-col justify-between cursor-pointer group"
            >
              <div>
                <span className="px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-bold text-[#0d9488] shadow-sm">
                  0% Joining Fee for New Partners
                </span>
                <div className="mt-4 bg-white/95 rounded-xl p-3.5 shadow-sm max-w-[240px]">
                  <div className="text-[11px] font-bold text-[#0d9488]">LazerPay Partner</div>
                  <div className="text-[10.5px] text-slate-500 mt-1">Total Transactions</div>
                  <div className="text-[18px] font-extrabold text-slate-900 tabular-nums">₹25,48,000</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 text-white text-[12px] font-bold group-hover:bg-[#0d9488] transition-colors">
                  <Play className="w-3.5 h-3.5 fill-current" /> 03:45
                </span>
                <span className="text-[11.5px] font-semibold text-teal-800">Click to preview walkthrough</span>
              </div>
            </div>

            <div>
              <h3 className="text-[18px] font-bold text-slate-900">New to Lazerpay ?</h3>
              <p className="text-[13px] text-slate-500 mt-1.5">
                Watch this quick tutorial to understand how to get started, manage transactions and grow your business.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                {GUIDES.map((g) => (
                  <button
                    key={g.title}
                    type="button"
                    onClick={() => setActiveGuide(g)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:border-[#0d9488] hover:bg-teal-50/40 text-left transition-colors"
                  >
                    <span className="flex items-center gap-2.5 text-[13px] font-semibold text-slate-800">
                      {g.icon}
                      {g.title}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Exclusive Offers Carousel */}
        <section className="pb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#0d9488]" />
              <h2 className="text-[19px] font-bold text-slate-900">Exclusive Offers</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous offer"
                onClick={() => setOfferIdx((i) => (i - 1 + OFFERS.length) % OFFERS.length)}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next offer"
                onClick={() => setOfferIdx((i) => (i + 1) % OFFERS.length)}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OFFERS.map((offer, idx) => (
              <div
                key={offer.title}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  idx === offerIdx ? 'border-[#0d9488] shadow-sm' : 'border-slate-200/80'
                }`}
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center mb-3">
                    {offer.icon}
                  </div>
                  <h4 className="text-[14px] font-bold text-slate-900">{offer.title}</h4>
                  <p className="text-[12px] text-slate-500 mt-1">{offer.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveOffer(offer)}
                  className="mt-3 text-left text-[12px] font-bold text-[#0d9488] hover:underline"
                >
                  Know More
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-4">
            {OFFERS.map((o, idx) => (
              <button
                key={o.title}
                type="button"
                aria-label={`Go to offer ${idx + 1}`}
                onClick={() => setOfferIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === offerIdx ? 'w-6 bg-[#0d9488]' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#0f2b46] to-[#0d9488] text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">ADVERTISEMENT</span>
              <h3 className="text-[18px] font-extrabold mt-0.5">0% Joining Fee for New Partners</h3>
              <p className="text-[12.5px] opacity-90 mt-0.5">
                Zero setup fee on manual &amp; automatic portal integrations with T+1 settlements.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                pushToast({
                  type: 'info',
                  title: 'Partner Program',
                  description: 'Sign in with the pre-filled demo credentials to explore the Commerce Partner portal.',
                })
              }
            >
              Explore Demo
            </Button>
          </div>
        </section>
      </main>

      <Modal
        open={!!activeGuide}
        onClose={() => setActiveGuide(null)}
        title={activeGuide?.title || ''}
        subtitle="LazerPay Commerce Partner Quick Guide"
      >
        <p className="text-[13px] text-[var(--color-text-body)] leading-relaxed">{activeGuide?.summary}</p>
      </Modal>

      <Modal
        open={!!activeOffer}
        onClose={() => setActiveOffer(null)}
        title={activeOffer?.title || ''}
        subtitle="Exclusive Partner Benefit"
      >
        <p className="text-[13px] text-[var(--color-text-body)] leading-relaxed">{activeOffer?.detail}</p>
      </Modal>

      <Modal
        open={showTutorialVideo}
        onClose={() => setShowTutorialVideo(false)}
        title="Partner Walkthrough (03:45)"
        subtitle="Getting started with LazerPay Commerce Partner"
      >
        <div className="p-6 rounded-xl bg-slate-900 text-white text-center">
          <Play className="w-10 h-10 mx-auto text-teal-400 mb-3" />
          <div className="text-[14px] font-bold">Interactive Onboarding Walkthrough</div>
          <p className="text-[12px] text-slate-300 mt-1 max-w-md mx-auto">
            1. Add a Manual or Automatic Portal · 2. Review Pay-In &amp; Payout queues in Live Status · 3. Resolve Hold Threads in Chat System · 4. Export Balance &amp; Inventory Reports.
          </p>
        </div>
      </Modal>
    </div>
  );
};
