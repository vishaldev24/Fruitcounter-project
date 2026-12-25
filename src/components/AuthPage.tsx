import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import type { Fruit, UserProfile } from '../types';
import { Fruit3DViewer } from './Fruit3DViewer';

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  city?: string;
  joinedAt: string;
}

interface AuthPageProps {
  fruits: Fruit[];
  accounts: StoredAccount[];
  initialMode?: 'login' | 'signup';
  isInitialGate?: boolean;
  onBack: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  onRegisterAccount: (account: StoredAccount) => void;
}

const DEMO_USER: UserProfile = {
  id: 'usr-demo-aarav',
  name: 'Aarav Sharma',
  email: 'aarav@fruitcounter.in',
  phone: '9820112233',
  city: 'Mumbai',
  provider: 'demo',
  joinedAt: new Date().toISOString(),
};

export function AuthPage({
  fruits,
  accounts,
  initialMode = 'login',
  isInitialGate = false,
  onBack,
  onLoginSuccess,
  onRegisterAccount,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [loginMethod, setLoginMethod] = useState<'email' | 'otp'>('email');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [forgotNotice, setForgotNotice] = useState(false);

  // OTP demo state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('482910');

  const [error, setError] = useState('');

  // Right-side 3D spotlight switcher
  const showcaseFruits = useMemo(() => {
    const ids = ['strawberry', 'alphonso-mango', 'banana'];
    return ids
      .map((id) => fruits.find((f) => f.id === id))
      .filter((f): f is Fruit => Boolean(f));
  }, [fruits]);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const activeFruit = showcaseFruits[showcaseIdx] ?? fruits[0];

  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) || /\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError('');
    setForgotNotice(false);
  };

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpCode('');
    setError('');
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setForgotNotice(false);

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Please enter your password (at least 4 characters).');
      return;
    }

    const match = accounts.find(
      (a) => a.email.toLowerCase() === normalizedEmail
    );

    if (match) {
      if (match.password !== password) {
        setError('Incorrect password for this account. Please try again.');
        return;
      }
      onLoginSuccess({
        id: match.id,
        name: match.name,
        email: match.email,
        phone: match.phone,
        city: match.city,
        provider: 'email',
        joinedAt: match.joinedAt,
      });
      return;
    }

    // Friendly demo fallback so reviewers can sign in with any valid email/password
    const derivedName =
      normalizedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Fruit Lover';

    onLoginSuccess({
      id: `usr-${Date.now()}`,
      name: derivedName,
      email: normalizedEmail,
      provider: 'email',
      joinedAt: new Date().toISOString(),
    });
  };

  const handleOtpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!otpSent) {
      handleSendOtp();
      return;
    }
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError(`Enter the 6-digit demo OTP (${generatedOtp}).`);
      return;
    }
    if (otpCode.trim() !== generatedOtp) {
      setError(`Invalid OTP. Use demo code ${generatedOtp}.`);
      return;
    }
    const digits = phone.replace(/\D/g, '');
    const existing = accounts.find((a) => a.phone === digits);
    onLoginSuccess({
      id: existing?.id ?? `usr-mob-${digits.slice(-4)}`,
      name: existing?.name ?? `Guest ${digits.slice(-4)}`,
      email: existing?.email ?? `${digits}@mobile.fruitcounter.in`,
      phone: digits,
      city: existing?.city,
      provider: 'mobile',
      joinedAt: existing?.joinedAt ?? new Date().toISOString(),
    });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const digits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (digits && !/^[6-9]\d{9}$/.test(digits)) {
      setError('Enter a valid 10-digit Indian mobile number or leave blank.');
      return;
    }
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }
    if (!acceptTerms) {
      setError('Please agree to the demo terms to continue.');
      return;
    }
    if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists. Try signing in.');
      return;
    }

    const newAccount: StoredAccount = {
      id: `usr-${Date.now()}`,
      name: trimmedName,
      email: normalizedEmail,
      phone: digits || undefined,
      password,
      joinedAt: new Date().toISOString(),
    };
    onRegisterAccount(newAccount);
    onLoginSuccess({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone,
      provider: 'email',
      joinedAt: newAccount.joinedAt,
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1280px] px-5 pb-12 pt-6 sm:px-8 lg:px-10 lg:pt-10"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBF9F5] ring-1 ring-[#E6E0D4]">
            <img
              src="/images/logo.webp"
              alt="Fruit Counter logo"
              draggable={false}
              className="h-[155%] w-[155%] max-w-none translate-y-[10%] object-contain"
            />
          </span>
          <span className="font-brand text-[21px] font-semibold tracking-[-0.02em] text-[#0D3829]">
            Fruit <span className="text-[#F07A0A]">Counter</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6C9] bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#52585C] transition hover:border-[#0D3829] hover:text-[#0D3829] cursor-pointer"
        >
          {isInitialGate ? (
            <>
              Browse as guest
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Fruit Counter
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Auth Form Card */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <div className="rounded-[28px] border border-[#E6E0D4] bg-white p-6 shadow-[0_18px_50px_rgba(16,25,32,0.05)] sm:p-9">
            <p className="font-label text-[10.5px] font-medium text-[#0D3829]">
              FRUIT COUNTER ACCOUNT
            </p>
            <h1 className="mt-2 font-editorial text-[42px] font-normal leading-[1] text-[#101920] sm:text-[50px]">
              {mode === 'login' ? 'Welcome back.' : 'Create account.'}
            </h1>
            <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#5C6266]">
              {mode === 'login'
                ? 'Sign in to access saved delivery addresses, faster UPI checkout, and live order tracking.'
                : 'Join Fruit Counter to save your favorite Indian fruits and track every fresh delivery.'}
            </p>

            {/* Sign in / Sign up Toggle */}
            <div className="mt-6 grid grid-cols-2 rounded-[14px] bg-[#F4F0E8] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`h-10 rounded-[10px] text-[13.5px] font-semibold transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#101920] shadow-xs'
                    : 'text-[#62686C] hover:text-[#101920]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`h-10 rounded-[10px] text-[13.5px] font-semibold transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#101920] shadow-xs'
                    : 'text-[#62686C] hover:text-[#101920]'
                }`}
              >
                Create account
              </button>
            </div>

            {/* Demo safety banner */}
            <div className="mt-4 flex items-center gap-2 rounded-[11px] bg-[#EFF6F1] px-3.5 py-2 text-[11.5px] text-[#1E5B2D]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Demo sign-in stored locally in your browser — no real OTP or email sent.</span>
            </div>

            {/* Sign-in sub-method switcher */}
            {mode === 'login' && (
              <div className="mt-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('email');
                    setError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                    loginMethod === 'email'
                      ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                      : 'border-[#DDD6C9] bg-white text-[#52585C]'
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email &amp; Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                    loginMethod === 'otp'
                      ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                      : 'border-[#DDD6C9] bg-white text-[#52585C]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Mobile OTP (+91)
                </button>
              </div>
            )}

            {/* LOGIN — Email & Password */}
            {mode === 'login' && loginMethod === 'email' && (
              <form noValidate onSubmit={handleEmailLogin} className="mt-5 space-y-4">
                <div>
                  <label className="text-[12px] font-semibold text-[#3C4448]">
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8084]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="h-12 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] pl-10 pr-4 text-[14px] text-[#101920] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[12px] font-semibold text-[#3C4448]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotNotice(true);
                        setError('');
                      }}
                      className="text-[11.5px] font-semibold text-[#0D3829] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8084]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="h-12 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] pl-10 pr-11 text-[14px] text-[#101920] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8084] hover:text-[#101920] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-[12.5px] text-[#52585C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0D3829]"
                  />
                  Keep me signed in on this device
                </label>

                {forgotNotice && (
                  <p className="rounded-[10px] bg-[#FDF3DC] px-3.5 py-2.5 text-[12.5px] text-[#7A4B08]">
                    Demo mode: sign in with any password (4+ chars) or try{' '}
                    <strong>Mobile OTP</strong> / <strong>Demo account</strong> below.
                  </p>
                )}

                {error && (
                  <p className="rounded-[10px] bg-[#FCEBEC] px-3.5 py-2.5 text-[12.5px] font-medium text-[#A22933]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="group flex h-[54px] w-full items-center justify-between rounded-[14px] bg-[#0D3829] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(13,56,41,0.16)] transition hover:bg-[#08291E] cursor-pointer"
                >
                  <span>Sign in to Fruit Counter</span>
                  <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )}

            {/* LOGIN — Mobile OTP */}
            {mode === 'login' && loginMethod === 'otp' && (
              <form noValidate onSubmit={handleOtpLogin} className="mt-5 space-y-4">
                <div>
                  <label className="text-[12px] font-semibold text-[#3C4448]">
                    Mobile Number (+91)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="flex h-12 shrink-0 items-center rounded-[12px] border border-[#DDD6C9] bg-[#F4F0E8] px-3 text-[13.5px] font-semibold text-[#101920]">
                      +91
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                        setOtpSent(false);
                      }}
                      placeholder="98XXXXXXXX"
                      className="h-12 flex-1 rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] px-4 text-[14.5px] tracking-wide text-[#101920] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between rounded-[10px] bg-[#FDF3DC] px-3.5 py-2 text-[12px] text-[#7A4B08]">
                      <span>
                        Demo OTP: <strong className="font-mono tracking-widest">{generatedOtp}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setOtpCode(generatedOtp)}
                        className="font-semibold underline cursor-pointer"
                      >
                        Auto-fill
                      </button>
                    </div>
                    <div>
                      <label className="text-[12px] font-semibold text-[#3C4448]">
                        Enter 6-digit OTP
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="• • • • • •"
                        className="mt-1.5 h-12 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] px-4 text-center font-mono text-[19px] tracking-[0.45em] text-[#101920] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p className="rounded-[10px] bg-[#FCEBEC] px-3.5 py-2.5 text-[12.5px] font-medium text-[#A22933]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="group flex h-[54px] w-full items-center justify-between rounded-[14px] bg-[#0D3829] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(13,56,41,0.16)] transition hover:bg-[#08291E] cursor-pointer"
                >
                  <span>{otpSent ? 'Verify OTP & Sign in' : 'Send demo OTP'}</span>
                  <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )}

            {/* SIGN UP */}
            {mode === 'signup' && (
              <form noValidate onSubmit={handleSignup} className="mt-5 space-y-3.5">
                <div>
                  <label className="text-[12px] font-semibold text-[#3C4448]">
                    Full Name *
                  </label>
                  <div className="relative mt-1">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8084]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                      className="h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] pl-10 pr-4 text-[14px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-semibold text-[#3C4448]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="priya@example.com"
                      className="mt-1 h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[14px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-[#3C4448]">
                      Mobile (+91 optional)
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="98XXXXXXXX"
                      className="mt-1 h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] px-3.5 text-[14px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#3C4448]">
                    Create Password *
                  </label>
                  <div className="relative mt-1">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8084]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-[#FBF9F5] pl-10 pr-11 text-[14px] focus:border-[#0D3829] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A8084] hover:text-[#101920] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-2 flex items-center gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 flex-1 rounded-full transition ${
                            passwordStrength >= lvl
                              ? passwordStrength <= 2
                                ? 'bg-[#E5A323]'
                                : 'bg-[#0D3829]'
                              : 'bg-[#E6E0D4]'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-[10.5px] font-medium text-[#5C6266]">
                        {passwordStrength <= 1
                          ? 'Weak'
                          : passwordStrength === 2
                          ? 'Fair'
                          : passwordStrength === 3
                          ? 'Good'
                          : 'Strong'}
                      </span>
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2 pt-1 text-[12px] text-[#52585C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#0D3829]"
                  />
                  <span>
                    I understand this is a local demo account stored in my browser for Fruit Counter.
                  </span>
                </label>

                {error && (
                  <p className="rounded-[10px] bg-[#FCEBEC] px-3.5 py-2.5 text-[12.5px] font-medium text-[#A22933]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="group flex h-[54px] w-full items-center justify-between rounded-[14px] bg-[#0D3829] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(13,56,41,0.16)] transition hover:bg-[#08291E] cursor-pointer"
                >
                  <span>Create account</span>
                  <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )}

            {/* Quick Divider & Demo Options */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E6E0D4]" />
              <span className="font-label text-[9.5px] text-[#7A8084]">OR CONTINUE WITH</span>
              <div className="h-px flex-1 bg-[#E6E0D4]" />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  onLoginSuccess({
                    id: 'usr-google-demo',
                    name: 'Priya Nair',
                    email: 'priya.nair@gmail.com',
                    city: 'Bengaluru',
                    provider: 'google',
                    joinedAt: new Date().toISOString(),
                  })
                }
                className="flex h-11 items-center justify-center gap-2 rounded-[12px] border border-[#DDD6C9] bg-white text-[13px] font-semibold text-[#101920] transition hover:border-[#0D3829]/50 hover:bg-[#F7F3EC] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4">
                  <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h5.89a5.04 5.04 0 0 1-2.18 3.31v2.77h3.53c2.07-1.91 3.26-4.72 3.26-8.32Z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.53-2.77c-.98.66-2.23 1.06-3.75 1.06-2.88 0-5.32-1.94-6.19-4.55H2.18v2.84A11 11 0 0 0 12 23Z" />
                  <path fill="#FBBC05" d="M5.81 14.08A6.6 6.6 0 0 1 5.46 12c0-.72.12-1.42.35-2.08V7.08H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.92l3.63-2.84Z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.08l3.63 2.84c.87-2.61 3.31-4.54 6.19-4.54Z" />
                </svg>
                Google (Demo)
              </button>
              <button
                type="button"
                onClick={() => onLoginSuccess(DEMO_USER)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[12px] border border-[#DDD6C9] bg-[#F7F3EC] text-[13px] font-semibold text-[#0D3829] transition hover:border-[#0D3829] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try demo user
              </button>
            </div>
          </div>
        </div>

        {/* Right: Editorial Live 3D Showcase */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="relative min-h-[380px] flex-1 overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(16,25,32,0.09)]">
            <div className="pointer-events-none absolute inset-x-5 top-5 z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-white/95 px-4 py-1.5 font-label text-[10px] font-medium text-[#101920] shadow-sm">
                LIVE 3D · {activeFruit.name.toUpperCase()}
              </span>
              <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
                {showcaseFruits.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setShowcaseIdx(i)}
                    aria-label={`Preview ${f.name}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === showcaseIdx ? 'w-6 bg-[#0D3829]' : 'w-2 bg-[#CFC7B8] hover:bg-[#0D3829]/50'
                    }`}
                  />
                ))}
              </div>
            </div>

            <Fruit3DViewer
              config={activeFruit.model3d}
              bgColor={activeFruit.theme.heroBg}
              bgColorSecondary={activeFruit.theme.heroBgSecondary}
              isDarkBg={activeFruit.theme.isDarkHero}
              className="h-full min-h-[380px] w-full"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { title: '30 Indian Fruits', desc: 'GI-tagged harvests in INR' },
              { title: 'Express & UPI', desc: 'GPay, PhonePe, Cards & COD' },
              { title: 'Live Tracking', desc: 'Instant status & reorder' },
            ].map((perk) => (
              <div
                key={perk.title}
                className="rounded-[18px] border border-[#E6E0D4] bg-white p-4"
              >
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#0D3829]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {perk.title}
                </div>
                <p className="mt-1 text-[12px] text-[#5C6266]">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
