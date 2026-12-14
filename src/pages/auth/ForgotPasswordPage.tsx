import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { usePartner } from '../../services/partnerStore';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { pushToast } = usePartner();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      pushToast({ type: 'error', title: 'Invalid Email', description: 'Enter a valid registered email.' });
      return;
    }
    setSent(true);
    pushToast({ type: 'success', title: 'Reset Link Sent', description: `Instructions sent to ${email}` });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <header className="h-[68px] bg-white border-b border-slate-200/80 flex items-center justify-center px-4">
        <Link to="/login">
          <Logo variant="login" />
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-[20px] border border-slate-200/80 shadow-sm p-8">
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-[#0d9488] mx-auto mb-3" />
              <h1 className="text-[20px] font-bold text-slate-900">Check your inbox</h1>
              <p className="text-[13px] text-slate-500 mt-1.5">
                We sent a password recovery link to <span className="font-semibold text-slate-800">{email}</span>.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0d9488] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-[22px] font-bold text-slate-900">Forgot Password?</h1>
              <p className="text-[13px] text-slate-500 mt-1">
                Enter your Commerce Partner email to receive reset instructions.
              </p>
              <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f5f6f8] border border-slate-200 text-[13.5px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#068476] hover:bg-[#056d61] text-white text-[14px] font-bold"
                >
                  Send Recovery Link
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#0d9488]"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
