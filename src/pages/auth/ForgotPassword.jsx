import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail]       = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');

  const isEmailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !isEmailValid(email)) {
      setError('Enter a valid workspace email address.');
      return;
    }
    setError('');
    setIsLoading(true);
    const result = await resetPassword(email);
    setIsLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen w-full auth-backdrop flex items-center justify-center p-4">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#2D83C7] opacity-30" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 right-1/4 w-80 h-80 rounded-full bg-[#12518A] opacity-35" />

      <section className="relative z-10 w-full max-w-md bg-white rounded-[24px] auth-card-shadow p-8 sm:p-10 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded bg-[#1769AA] text-white flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>deployed_code</span>
            </div>
            <span className="font-headline font-semibold text-base text-[#243247] tracking-wide">Visual Tech</span>
          </div>
          <h1 className="font-headline font-bold text-[24px] text-[#243247]">Reset Password</h1>
          <p className="font-body text-sm text-[#585F68]">
            Enter your workspace email and we'll send you reset instructions.
          </p>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 px-4 py-3 rounded-[12px] bg-[#E8F5E9] text-[#0B3D1A]">
              <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '18px' }} aria-hidden>check_circle</span>
              <p className="font-body text-sm">
                If <span className="font-semibold">{email}</span> is registered, you'll receive reset instructions shortly. Check your inbox.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all duration-150 shadow-md hover:shadow-lg"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>arrow_back</span>
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 w-full">
              <span className="font-body text-xs font-semibold text-[#243247]">Workspace Email</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-[#585F68] pointer-events-none" style={{ fontSize: '16px' }} aria-hidden>mail</span>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@visualtech.io"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  aria-invalid={!!error}
                  className={`w-full pl-11 pr-4 py-3 bg-[#F3F6FA] border rounded-[12px] font-body text-sm text-[#243247] placeholder:text-[#585F68] focus:bg-white focus:border-[#1769AA] focus:ring-2 focus:ring-[#EAF4FF] focus:outline-none transition-colors ${error ? 'border-[#BA1A1A]' : 'border-[#DCE5EF]'}`}
                />
              </div>
              {error && <span className="font-body text-[11px] text-[#BA1A1A]">{error}</span>}
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all duration-150 shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {isLoading && <span className="material-symbols-outlined spinner-rotate" style={{ fontSize: '16px' }} aria-hidden>progress_activity</span>}
              {isLoading ? 'Sending...' : 'Send Reset Instructions'}
            </button>

            <Link
              to="/login"
              className="text-center font-body text-sm text-[#1769AA] hover:text-[#12518A] hover:underline transition-colors"
            >
              ← Back to Login
            </Link>
          </form>
        )}
      </section>
    </main>
  );
}
