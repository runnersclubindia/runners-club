import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { RunTerrain, RunnerDivision } from '../types';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const {
    currentUser,
    configError,
    signInWithEmail,
    signUpWithEmail,
    signOut,
  } = useClub();

  const [mode, setMode] = useState<'login' | 'register'>(
    pathname === '/register' ? 'register' : 'login'
  );

  useEffect(() => {
    if (pathname === '/register') setMode('register');
    if (pathname === '/login') setMode('login');
  }, [pathname]);

  // Login form state (no pre-filled demo credentials)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [city, setCity] = useState('');
  const [division, setDivision] = useState<RunnerDivision>('Open');
  const [terrain, setTerrain] = useState<RunTerrain>('Road');
  const [regError, setRegError] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [emailConfirmationNotice, setEmailConfirmationNotice] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError('Please enter your password (at least 6 characters).');
      return;
    }

    setLoginSubmitting(true);
    const result = await signInWithEmail(loginEmail, loginPassword);
    setLoginSubmitting(false);

    if (!result.ok) {
      setLoginError(result.error ?? 'Invalid email or password.');
      return;
    }
    navigate('/dashboard');
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setEmailConfirmationNotice('');

    if (fullName.trim().length < 2) {
      setRegError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setRegError('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 8) {
      setRegError('Password must be at least 8 characters long.');
      return;
    }

    setRegSubmitting(true);
    const result = await signUpWithEmail({
      fullName,
      email: regEmail,
      password: regPassword,
      city,
      division,
      preferredTerrain: terrain,
    });
    setRegSubmitting(false);

    if (!result.ok) {
      setRegError(result.error ?? 'Unable to create account.');
      return;
    }

    if (result.requiresEmailConfirmation) {
      setEmailConfirmationNotice(
        `We sent a confirmation link to ${regEmail.trim()}. Please verify your email address before signing in.`
      );
      setRegPassword('');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Account Context & Active Session */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#C8FF00] mb-2">
              RUNNER&apos;S CLUB · Member Authentication
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
              RUNNER ACCESS
            </h1>
            <p className="mt-3 text-sm text-[#A3A89E] leading-relaxed">
              Sign in with your email and password or register a new runner account to enroll in weekly and monthly competitions, log runs, and track your standings.
            </p>
          </div>

          {currentUser ? (
            <div className="p-5 rounded-2xl bg-[#191C17] border border-[#5B7034] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0B0C0A] border border-[#5B7034] flex items-center justify-center font-mono text-sm font-bold text-[#C8FF00] shrink-0">
                  {currentUser.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F4F5F0] truncate">
                    Signed in as {currentUser.fullName}
                  </p>
                  <p className="text-xs text-[#A3A89E] truncate">
                    {currentUser.email || currentUser.handle} · {currentUser.division}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-xs font-semibold text-[#F4F5F0] hover:border-[#5B7034] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25] space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F5F0]">
                <Lock className="w-4 h-4 text-[#C8FF00] shrink-0" />
                <span>Protected by Supabase Auth & RLS</span>
              </div>
              <p className="text-xs text-[#A3A89E] leading-relaxed">
                Your credentials are authenticated directly through Supabase Auth. Row Level Security ensures only you can modify your runner profile and logged runs.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Login & Registration Form Card */}
        <div className="lg:col-span-7 bg-[#131512] border border-[#2A2F25] rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] mb-7">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setRegError('');
                setEmailConfirmationNotice('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setLoginError('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Sign in to RUNNER&apos;S CLUB
                </h2>
                <p className="text-xs text-[#A3A89E] mt-1">
                  Enter the email address and password associated with your club account.
                </p>
              </div>

              {loginError && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {loginError}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#D6DBD0]"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="runner@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#D6DBD0]"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loginSubmitting || configError}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>{loginSubmitting ? 'Signing In...' : 'Sign In'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Register Your Runner Account
                </h2>
                <p className="text-xs text-[#A3A89E] mt-1">
                  Creates a verified runner profile connected to the RUNNER&apos;S CLUB database.
                </p>
              </div>

              {regError && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {regError}
                </div>
              )}

              {emailConfirmationNotice && (
                <div className="p-4 rounded-xl bg-[#252E1A] border border-[#5B7034] flex items-start gap-2.5 text-xs text-[#F4F5F0]">
                  <CheckCircle2 className="w-4 h-4 text-[#C8FF00] shrink-0 mt-0.5" />
                  <span>{emailConfirmationNotice}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-medium text-[#D6DBD0]"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Maya Krishnan"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-city"
                    className="block text-xs font-medium text-[#D6DBD0]"
                  >
                    City
                  </label>
                  <input
                    id="reg-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-medium text-[#D6DBD0]"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="maya@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-medium text-[#D6DBD0]"
                >
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-division"
                    className="block text-xs font-medium text-[#D6DBD0]"
                  >
                    Competition Division
                  </label>
                  <select
                    id="reg-division"
                    value={division}
                    onChange={(e) =>
                      setDivision(e.target.value as RunnerDivision)
                    }
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  >
                    <option value="Open">Open Division</option>
                    <option value="Masters 40+">Masters 40+</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-terrain"
                    className="block text-xs font-medium text-[#D6DBD0]"
                  >
                    Primary Surface
                  </label>
                  <select
                    id="reg-terrain"
                    value={terrain}
                    onChange={(e) => setTerrain(e.target.value as RunTerrain)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  >
                    <option value="Road">Road</option>
                    <option value="Trail">Trail</option>
                    <option value="Track">Track</option>
                    <option value="Treadmill">Treadmill</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={regSubmitting || configError}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{regSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-[#2A2F25] flex items-center gap-2.5 text-xs text-[#A3A89E]">
            <ShieldCheck className="w-4 h-4 text-[#7C9450] shrink-0" />
            <span>Free club membership · Authenticated via Supabase Auth.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
