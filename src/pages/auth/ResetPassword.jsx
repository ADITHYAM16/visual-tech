import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword]     = useState('');
  const [confirm, setConfirm]       = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState(false);
  const [validLink, setValidLink]   = useState(null); // null = checking

  // Supabase sends the token in the URL hash; onAuthStateChange picks it up
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setValidLink(true);
    });
    // Give it 2s to fire; if not, the link is invalid/expired
    const timer = setTimeout(() => setValidLink(v => v === null ? false : v), 2000);
    return () => { subscription.unsubscribe(); clearTimeout(timer); };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    const result = await updatePassword(password);
    setIsLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setSuccess(true);
    setTimeout(() => navigate('/login', { replace: true }), 2500);
  }

  if (validLink === null) {
    return (
      <main className="min-h-screen w-full auth-backdrop flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined spinner-rotate text-white" style={{ fontSize: '36px' }}>progress_activity</span>
          <p className="font-body text-white text-sm">Verifying reset link...</p>
        </div>
      </main>
    );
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
          <h1 className="font-headline font-bold text-[24px] text-[#243247]">Set New Password</h1>
          <p className="font-body text-sm text-[#585F68]">Choose a strong password for your account.</p>
        </div>

        {!validLink ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 px-4 py-3 rounded-[12px] bg-[#FFEDEA] text-[#410002]">
              <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '18px' }} aria-hidden>error</span>
              <p className="font-body text-sm">This reset link is invalid or has expired. Please request a new one.</p>
            </div>
            <Link to="/forgot-password" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all shadow-md">
              Request New Link
            </Link>
          </div>
        ) : success ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 px-4 py-3 rounded-[12px] bg-[#E8F5E9] text-[#0B3D1A]">
              <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '18px' }} aria-hidden>check_circle</span>
              <p className="font-body text-sm">Password updated successfully! Redirecting to login...</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {error && (
              <div className="flex items-start gap-2 px-4 py-2 rounded-[12px] bg-[#FFEDEA] text-[#410002]">
                <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '16px' }} aria-hidden>error</span>
                <p className="font-body text-sm">{error}</p>
              </div>
            )}

            <label className="flex flex-col gap-1 w-full">
              <span className="font-body text-xs font-semibold text-[#243247]">New Password</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-[#585F68] pointer-events-none" style={{ fontSize: '16px' }} aria-hidden>lock</span>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 bg-[#F3F6FA] border border-[#DCE5EF] rounded-[12px] font-body text-sm text-[#243247] placeholder:text-[#585F68] focus:bg-white focus:border-[#1769AA] focus:ring-2 focus:ring-[#EAF4FF] focus:outline-none transition-colors"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-2.5 p-1 rounded-[6px] text-[#585F68] hover:text-[#1769AA] hover:bg-[#EAF4FF] transition-colors">
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>{showPw ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </label>

            <label className="flex flex-col gap-1 w-full">
              <span className="font-body text-xs font-semibold text-[#243247]">Confirm Password</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-[#585F68] pointer-events-none" style={{ fontSize: '16px' }} aria-hidden>lock</span>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-[#F3F6FA] border border-[#DCE5EF] rounded-[12px] font-body text-sm text-[#243247] placeholder:text-[#585F68] focus:bg-white focus:border-[#1769AA] focus:ring-2 focus:ring-[#EAF4FF] focus:outline-none transition-colors"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {isLoading && <span className="material-symbols-outlined spinner-rotate" style={{ fontSize: '16px' }} aria-hidden>progress_activity</span>}
              {isLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
