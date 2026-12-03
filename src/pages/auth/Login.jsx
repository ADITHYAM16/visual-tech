import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/Visual Tech Orbital Logo.png';

const roleConfig = {
  admin: {
    heading: 'Admin Login',
    subtitle: 'Access your administration dashboard.',
    buttonText: 'Sign In as Admin',
    placeholder: 'admin@visualtech.io',
  },
  manager: {
    heading: 'Project Manager Login',
    subtitle: 'Manage your projects and development teams.',
    buttonText: 'Sign In as Project Manager',
    placeholder: 'pm@visualtech.io',
  },
  developer: {
    heading: 'Developer Login',
    subtitle: 'Access your assigned projects and tasks.',
    buttonText: 'Sign In as Developer',
    placeholder: 'developer@visualtech.io',
  },
};

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  const [selectedRole, setSelectedRole] = useState('developer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      const map = { admin: '/admin/dashboard', manager: '/manager/dashboard', developer: '/developer/dashboard' };
      navigate(map[user.role] || '/login', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const cfg = roleConfig[selectedRole];
  const isEmailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const canSubmit = email.trim().length > 0 && password.trim().length > 0 && !isLoading;

  function clearErrors() {
    setEmailError('');
    setPasswordError('');
    setBanner(null);
  }

  // Clear fields and errors on every tab switch — no credential carry-over between roles
  useEffect(() => {
    setEmail('');
    setPassword('');
    setEmailError('');
    setPasswordError('');
    setBanner(null);
  }, [selectedRole]);

  function handleForgotPassword() {
    navigate('/forgot-password');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    clearErrors();
    let hasError = false;
    if (!email || !isEmailValid(email)) {
      setEmailError('Enter a valid workspace email address.');
      hasError = true;
    }
    if (!password || password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    }
    if (hasError) {
      setBanner({ type: 'error', message: 'Please check the highlighted fields and try again.' });
      return;
    }
    setIsLoading(true);
    const result = await login(email, password, selectedRole);
    setIsLoading(false);
    if (!result.success) {
      setBanner({ type: 'error', message: result.message });
    } else {
      setBanner({ type: 'success', message: `Authenticated. Redirecting to workspace...` });
      const map = { admin: '/admin/dashboard', manager: '/manager/dashboard', developer: '/developer/dashboard' };
      setTimeout(() => navigate(map[result.user.role] || '/login', { replace: true }), 600);
    }
  }

  const bannerClasses = {
    error: 'bg-[#FFEDEA] text-[#410002]',
    success: 'bg-[#E8F5E9] text-[#0B3D1A]',
    info: 'bg-[#EAF4FF] text-[#12518A]',
  };
  const bannerIcons = { error: 'error', success: 'check_circle', info: 'info' };

  return (
    <main className="min-h-screen w-full auth-backdrop relative overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-12">

      {/* ── Animated blobs ── */}
      <div aria-hidden className="blob-1 pointer-events-none absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-[#2D83C7] opacity-25" />
      <div aria-hidden className="blob-2 pointer-events-none absolute top-1/2 -right-40 w-[520px] h-[520px] rounded-full bg-[#12518A] opacity-30" />
      <div aria-hidden className="blob-3 pointer-events-none absolute -bottom-40 left-1/4 w-[440px] h-[440px] rounded-full bg-[#1769AA] opacity-20" />

      {/* ── Pulse rings ── */}
      <div aria-hidden className="pulse-ring" style={{ width: 120, height: 120, top: '12%', left: '8%', animationDelay: '0s' }} />
      <div aria-hidden className="pulse-ring" style={{ width: 80,  height: 80,  bottom: '18%', right: '6%', animationDelay: '1.4s' }} />
      <div aria-hidden className="pulse-ring" style={{ width: 60,  height: 60,  top: '55%', left: '3%', animationDelay: '2.8s' }} />

      {/* ── Floating particles ── */}
      {[
        { w:10, l:'8%',  d:'0s',   dur:'9s'  },
        { w:6,  l:'18%', d:'1.5s', dur:'12s' },
        { w:14, l:'30%', d:'3s',   dur:'8s'  },
        { w:8,  l:'45%', d:'0.8s', dur:'11s' },
        { w:5,  l:'60%', d:'2.2s', dur:'14s' },
        { w:12, l:'72%', d:'4s',   dur:'10s' },
        { w:7,  l:'85%', d:'1s',   dur:'13s' },
        { w:9,  l:'93%', d:'3.5s', dur:'9s'  },
      ].map((p, i) => (
        <div key={i} aria-hidden className="particle"
          style={{ width: p.w, height: p.w, left: p.l, bottom: '-20px', animationDelay: p.d, animationDuration: p.dur }} />
      ))}

      {/* ── 3D spheres ── */}
      <div aria-hidden className="pointer-events-none absolute top-10 left-12 w-24 h-24 rounded-full sphere-3d-soft opacity-60" />
      <div aria-hidden className="pointer-events-none absolute bottom-12 right-16 w-32 h-32 rounded-full sphere-3d opacity-55" />
      <div aria-hidden className="pointer-events-none hidden md:block absolute top-1/2 left-6 w-14 h-14 rounded-full sphere-3d opacity-40" />

      {/* ── Orbit rings ── */}
      <div aria-hidden className="pointer-events-none absolute top-16 right-1/4 w-20 h-20 rounded-full border-2 border-white border-opacity-20 animate-orbit-ring" />
      <div aria-hidden className="pointer-events-none absolute bottom-20 left-1/4 w-14 h-14 rounded-full border border-white border-opacity-15 animate-orbit-ring" style={{ animationDuration: '9s', animationDelay: '0.3s' }} />

      <section className="relative z-10 w-full max-w-6xl bg-white rounded-[24px] auth-card-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-fade-in-up">

        {/* LEFT: Welcome Panel */}
        <div className="relative md:col-span-5 lg:col-span-6 welcome-panel-gradient text-white p-6 sm:p-8 lg:p-12 flex flex-col justify-between overflow-hidden min-h-72 md:min-h-full">
          <div aria-hidden className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 rounded-full bg-white opacity-5" />
          <div aria-hidden className="pointer-events-none absolute top-1/3 right-8 w-40 h-40 rounded-full border border-white opacity-15" />
          <div aria-hidden className="pointer-events-none absolute -bottom-14 -left-10 w-44 h-44 sm:w-52 sm:h-52 rounded-full sphere-3d opacity-95" />
          <div aria-hidden className="pointer-events-none hidden md:block absolute bottom-8 right-10 w-36 h-36 rounded-full sphere-3d-soft z-20" />

          {/* Curved transition desktop */}
          <svg aria-hidden viewBox="0 0 120 600" preserveAspectRatio="none" className="hidden md:block pointer-events-none absolute top-0 right-0 h-full w-14 lg:w-20 z-10 fill-white">
            <path d="M120,0 L120,600 L18,600 C72,460 88,350 62,210 C42,100 18,40 0,0 Z" />
          </svg>
          {/* Curved transition mobile */}
          <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="md:hidden pointer-events-none absolute bottom-0 left-0 w-full h-7 z-10 fill-white">
            <path d="M0,40 L400,40 L400,8 C290,34 110,34 0,8 Z" />
          </svg>

          <div className="relative z-20 flex flex-col gap-4 md:pr-8">
            <div className="inline-flex items-center gap-2 animate-fade-in-left">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden p-1 animate-logo-pulse">
                <img src={logo} alt="Visual Tech Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-headline font-semibold text-base tracking-wide">Visual Tech</span>
            </div>
            <div className="flex flex-col gap-2 mt-1 animate-fade-in-left delay-200">
              <p className="font-body text-xs uppercase tracking-widest opacity-90">WELCOME TO VISUAL TECH</p>
              <h1 className="font-headline font-extrabold text-[28px] lg:text-[36px] leading-tight">
                Manage Projects. Empower Developers. Deliver Results.
              </h1>
              <p className="font-body text-sm opacity-90 max-w-sm">
                Your centralized workspace to manage projects, collaborate with teams and track development progress.
              </p>
            </div>
          </div>

          <div className="relative z-20 mt-6 mb-4 md:mb-8 md:pr-8 animate-fade-in-left delay-400">
            <div className="bg-[#12518A] bg-opacity-90 border border-white border-opacity-25 rounded-[16px] p-4 max-w-xs shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-white" style={{ fontSize: '16px' }} aria-hidden>account_tree</span>
                  <span className="font-body text-xs font-semibold text-white">Sprint Pipeline</span>
                </div>
                <span className="font-mono text-xs text-white bg-[#1769AA] px-2 py-0.5 rounded-full">v2.4</span>
              </div>
              <div className="grid grid-cols-3 gap-1 items-center">
                {[['Plan','12 tasks'],['Build','8 active'],['Ship','94%']].map(([label, val], i) => (
                  <div key={label} className={`${i === 1 ? 'bg-[#1769AA] border-white border-opacity-35' : 'bg-[#12518A] border-white border-opacity-20'} border rounded-[6px] px-2 py-1 flex flex-col gap-0.5`}>
                    <span className="font-body text-[11px] font-medium text-white">{label}</span>
                    <span className="font-mono text-xs text-white tabular-nums">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Login Form */}
        <div className="relative md:col-span-7 lg:col-span-6 bg-white text-[#243247] p-6 sm:p-8 lg:p-12 flex flex-col justify-center overflow-hidden">
          <div aria-hidden className="pointer-events-none hidden sm:block absolute -bottom-10 -right-10 w-28 h-28 rounded-full sphere-3d opacity-90" />

          <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col gap-6">
            <header className="flex flex-col items-center gap-3 animate-fade-in-down">
              <div className="w-20 h-20 rounded-full bg-white border border-[#DCE5EF] shadow flex items-center justify-center overflow-hidden p-1.5 animate-logo-pulse">
                <img src={logo} alt="Visual Tech Logo" className="w-full h-full object-contain" />
              </div>
              <div className="text-center">
                <p className="font-body text-xs font-semibold text-[#1769AA]">Welcome Back!</p>
                <p className="font-body text-sm text-[#585F68]">Sign in to continue to your workspace.</p>
              </div>
            </header>

            {/* Role Selection */}
            <div role="radiogroup" aria-label="Select your Visual Tech role" className="grid grid-cols-3 gap-2 items-stretch animate-fade-in-up delay-100">
              {Object.entries(roleConfig).map(([role, rc]) => {
                const isSelected = selectedRole === role;
                const icons = { admin: 'verified_user', manager: 'work', developer: 'code' };
                return (
                  <div
                    key={role}
                    role="radio"
                    tabIndex={0}
                    aria-checked={isSelected}
                    onClick={() => { setSelectedRole(role); clearErrors(); }}
                    onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelectedRole(role))}
                    className={`h-full flex flex-col items-start justify-between gap-1 p-2.5 sm:p-3 rounded-[12px] cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] ${
                      isSelected
                        ? 'border-2 border-[#1769AA] bg-[#EAF4FF]'
                        : 'border border-[#DCE5EF] bg-[#F3F6FA] hover:bg-[#EAF4FF] hover:border-[#1769AA]'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-1">
                      <span className={`material-symbols-outlined ${isSelected ? 'text-[#1769AA]' : 'text-[#585F68]'} transition-colors`} style={{ fontSize: '16px' }} aria-hidden>{icons[role]}</span>
                      {isSelected && <span className="material-symbols-outlined text-[#1769AA]" style={{ fontSize: '12px' }} aria-hidden>check_circle</span>}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0 w-full">
                      <span className="font-headline text-xs font-semibold text-[#243247] capitalize">{role === 'manager' ? 'Project Manager' : role.charAt(0).toUpperCase() + role.slice(1)}</span>
                      <span className="font-body text-[11px] text-[#585F68]">{role === 'admin' ? 'System Admin' : role === 'manager' ? 'Manage Projects' : 'My Workspace'}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dynamic heading */}
            <div className="flex flex-col gap-1 animate-fade-in-right delay-200">
              <h2 className="font-headline font-bold text-[22px] text-[#243247]">{cfg.heading}</h2>
              <p className="font-body text-sm text-[#585F68]">{cfg.subtitle}</p>
            </div>

            {/* Banner */}
            {banner && (
              <div role="alert" className={`rounded-[12px] px-4 py-2 flex items-start gap-2 ${bannerClasses[banner.type]}`}>
                <span className="material-symbols-outlined shrink-0 mt-0.5" style={{ fontSize: '16px' }} aria-hidden>{bannerIcons[banner.type]}</span>
                <p className="font-body text-sm">{banner.message}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 animate-fade-in-up delay-300">
              {/* Email */}
              <label className="flex flex-col gap-1 w-full">
                <span className="font-body text-xs font-semibold text-[#243247]">Email Address</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-[#585F68] pointer-events-none" style={{ fontSize: '16px' }} aria-hidden>person</span>
                  <input
                    id="email-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={cfg.placeholder}
                    value={email}
                    onChange={e => { setEmail(e.target.value); clearErrors(); }}
                    aria-invalid={!!emailError}
                    className={`w-full pl-11 pr-4 py-3 bg-[#F3F6FA] border rounded-[12px] font-body text-sm text-[#243247] placeholder:text-[#585F68] focus:bg-white focus:border-[#1769AA] focus:ring-2 focus:ring-[#EAF4FF] focus:outline-none transition-colors ${emailError ? 'border-[#BA1A1A]' : 'border-[#DCE5EF]'}`}
                  />
                </div>
                {emailError && <span className="font-body text-[11px] text-[#BA1A1A]">{emailError}</span>}
              </label>

              {/* Password */}
              <label className="flex flex-col gap-1 w-full">
                <span className="font-body text-xs font-semibold text-[#243247]">Password</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-[#585F68] pointer-events-none" style={{ fontSize: '16px' }} aria-hidden>lock</span>
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); clearErrors(); }}
                    aria-invalid={!!passwordError}
                    className={`w-full pl-11 pr-11 py-3 bg-[#F3F6FA] border rounded-[12px] font-body text-sm text-[#243247] placeholder:text-[#585F68] focus:bg-white focus:border-[#1769AA] focus:ring-2 focus:ring-[#EAF4FF] focus:outline-none transition-colors ${passwordError ? 'border-[#BA1A1A]' : 'border-[#DCE5EF]'}`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-2.5 inline-flex items-center justify-center p-1 rounded-[6px] text-[#585F68] hover:text-[#1769AA] hover:bg-[#EAF4FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }} aria-hidden>{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {passwordError && <span className="font-body text-[11px] text-[#BA1A1A]">{passwordError}</span>}
              </label>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-[6px] border-[#DCE5EF] text-[#1769AA] focus:ring-[#1769AA] focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="font-body text-sm text-[#585F68]">Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-body text-xs font-semibold text-[#1769AA] hover:text-[#12518A] hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] rounded-[6px]"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#12518A] text-white rounded-[10px] font-body font-semibold text-sm transition-all duration-150 shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] focus-visible:ring-offset-2 disabled:bg-[#F3F6FA] disabled:text-[#585F68] disabled:border disabled:border-[#DCE5EF] disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
              >
                {isLoading && <span className="material-symbols-outlined spinner-rotate" style={{ fontSize: '16px' }} aria-hidden>progress_activity</span>}
                <span>{isLoading ? 'Signing In...' : cfg.buttonText}</span>
              </button>
            </form>

            <footer className="pt-1 text-center">
              <p className="font-body text-sm text-[#585F68]">New to Visual Tech? Contact your administrator.</p>
            </footer>
          </div>
        </div>
      </section>
    </main>
  );
}
