import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  function handleGoHome() {
    if (!isAuthenticated) { navigate('/login', { replace: true }); return; }
    const map = { admin: '/admin/dashboard', manager: '/manager/dashboard', developer: '/developer/dashboard' };
    navigate(map[user?.role] || '/login', { replace: true });
  }

  return (
    <main className="min-h-screen w-full auth-backdrop flex items-center justify-center p-4">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#2D83C7] opacity-25" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 right-1/4 w-80 h-80 rounded-full bg-[#12518A] opacity-30" />

      <section className="relative z-10 w-full max-w-md bg-white rounded-[24px] auth-card-shadow p-10 flex flex-col items-center gap-6 text-center">
        <div className="w-20 h-20 rounded-full bg-[#EAF4FF] flex items-center justify-center">
          <span className="material-symbols-outlined text-[#1769AA]" style={{ fontSize: '36px' }} aria-hidden>search_off</span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="font-headline font-extrabold text-[72px] text-[#1769AA] leading-none tabular-nums">404</p>
          <h1 className="font-headline font-bold text-[22px] text-[#243247]">Page Not Found</h1>
          <p className="font-body text-sm text-[#585F68] max-w-xs mx-auto">
            The page you're looking for doesn't exist or you don't have permission to access it.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <button
            onClick={handleGoHome}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all duration-150 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>home</span>
            Go to Dashboard
          </button>
          <Link
            to="/login"
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F3F6FA] hover:bg-[#EAF4FF] text-[#1769AA] border border-[#DCE5EF] rounded-[10px] font-body font-semibold text-sm transition-all duration-150"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>login</span>
            Sign In
          </Link>
        </div>

        <p className="font-body text-xs text-[#585F68]">
          Visual Tech · Project Management System
        </p>
      </section>
    </main>
  );
}
