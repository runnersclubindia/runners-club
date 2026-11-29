import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { RunTerrain, RunnerDivision } from '../types';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { state, currentUser, signInDemoUser, signInDemoEmail, registerDemoUser, signOutDemo } =
    useClub();

  const [mode, setMode] = useState<'login' | 'register'>(
    pathname === '/register' ? 'register' : 'login'
  );

  useEffect(() => {
    if (pathname === '/register') setMode('register');
    if (pathname === '/login') setMode('login');
  }, [pathname]);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('aarav@runnersclub.demo');
  const [loginPassword, setLoginPassword] = useState('demo-runner-2026');
  const [loginError, setLoginError] = useState('');

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [city, setCity] = useState('');
  const [division, setDivision] = useState<RunnerDivision>('Open');
  const [terrain, setTerrain] = useState<RunTerrain>('Road');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setLoginError('Enter a valid email address to test the demo sign-in.');
      return;
    }
    if (loginPassword.trim().length < 4) {
      setLoginError('Enter any 4+ character placeholder password for this demo.');
      return;
    }
    signInDemoEmail(loginEmail);
    navigate('/dashboard');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (fullName.trim().length < 2) {
      setRegError('Please enter your runner name (at least 2 characters).');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setRegError('Please enter a valid email address.');
      return;
    }
    if (regPassword.trim().length < 6) {
      setRegError('Enter at least 6 characters for the demo password field.');
      return;
    }
    registerDemoUser({
      fullName,
      email: regEmail,
      city: city || 'Bengaluru',
      division,
      preferredTerrain: terrain,
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Demo Mode Disclosure & Quick Demo Persona Switcher */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#C8FF00] mb-2">
              DEMO MODE · Simulated Authentication UI
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
              RUNNER ACCESS
            </h1>
            <p className="mt-3 text-sm text-[#A3A89E] leading-relaxed">
              Sign in or register a local demo profile to join competitions, log runs, unlock badges, or preview the club admin dashboard.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#191C17] border border-[#5B7034]/70 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F5F0]">
              <AlertCircle className="w-4 h-4 text-[#C8FF00] shrink-0" />
              <span>Important Demo Notice</span>
            </div>
            <p className="text-xs text-[#D6DBD0] leading-relaxed">
              This login and registration interface is a frontend simulation backed by browser storage. It is <strong>not real authentication</strong> and stores no passwords remotely. The service layer is structured for drop-in Supabase Auth integration when ready.
            </p>
          </div>

          {/* Instant Demo Persona Switcher */}
          <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#F4F5F0]">
                One-Tap Demo Profiles
              </h2>
              {currentUser && (
                <button
                  type="button"
                  onClick={signOutDemo}
                  className="text-xs text-[#A3A89E] hover:text-[#F4F5F0] underline underline-offset-4 cursor-pointer"
                >
                  Sign Out
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {state.users.slice(0, 4).map((u) => {
                const isActive = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      signInDemoUser(u.id);
                      navigate(u.role === 'admin' ? '/admin' : '/dashboard');
                    }}
                    className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#252E1A] border-[#5B7034]'
                        : 'bg-[#0B0C0A] border-[#2A2F25] hover:border-[#5B7034]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#191C17] border border-[#2A2F25] flex items-center justify-center font-mono text-xs font-semibold text-[#C8FF00] shrink-0">
                        {u.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F4F5F0] truncate">
                          {u.fullName}
                        </p>
                        <p className="text-xs text-[#A3A89E] truncate">
                          {u.role === 'admin' ? 'Club Admin Demo' : 'Runner Demo'} · {u.city}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#C8FF00] shrink-0">
                      {isActive ? 'Active' : 'Use'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Login & Registration Form Card */}
        <div className="lg:col-span-7 bg-[#131512] border border-[#2A2F25] rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] mb-7">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Demo Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Create Demo Profile
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Sign in to RUNNER&apos;S CLUB
                </h2>
                <p className="text-xs text-[#A3A89E] mt-1">
                  Use <span className="font-mono text-[#F4F5F0]">aarav@runnersclub.demo</span> (Runner) or{' '}
                  <span className="font-mono text-[#F4F5F0]">admin@runnersclub.demo</span> (Admin).
                </p>
              </div>

              {loginError && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {loginError}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-medium text-[#D6DBD0]">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="runner@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-xs font-medium text-[#D6DBD0]">
                  Password (Demo placeholder — not sent to any server)
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00] transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Continue in Demo Mode</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-5" noValidate>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Register a Demo Runner Profile
                </h2>
                <p className="text-xs text-[#A3A89E] mt-1">
                  Creates a local profile in your browser so you can test logging runs and climbing the standings.
                </p>
              </div>

              {regError && (
                <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {regError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="block text-xs font-medium text-[#D6DBD0]">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Maya Krishnan"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-city" className="block text-xs font-medium text-[#D6DBD0]">
                    City
                  </label>
                  <input
                    id="reg-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="block text-xs font-medium text-[#D6DBD0]">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="maya@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-xs font-medium text-[#D6DBD0]">
                  Demo Password (local validation only)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-division" className="block text-xs font-medium text-[#D6DBD0]">
                    Competition Division
                  </label>
                  <select
                    id="reg-division"
                    value={division}
                    onChange={(e) => setDivision(e.target.value as RunnerDivision)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  >
                    <option value="Open">Open Division</option>
                    <option value="Masters 40+">Masters 40+</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-terrain" className="block text-xs font-medium text-[#D6DBD0]">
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
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Create Demo Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-[#2A2F25] flex items-center gap-2.5 text-xs text-[#A3A89E]">
            <ShieldCheck className="w-4 h-4 text-[#7C9450] shrink-0" />
            <span>Free club preview · Ready for Supabase Auth & Row-Level Security later.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
