import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Award,
  Home,
  LayoutDashboard,
  PlusCircle,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const { currentUser, toast, dismissToast } = useClub();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const desktopLinks = [
    { to: '/competitions', label: 'Competitions' },
    { to: '/leaderboard', label: 'Leaderboard' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/badges', label: 'Badges' },
    { to: '/admin', label: 'Admin' },
  ];

  const mobileTabs = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/competitions', label: 'Compete', icon: Trophy, end: false },
    { to: '/log-run', label: 'Log Run', icon: PlusCircle, end: false },
    { to: '/leaderboard', label: 'Ranks', icon: Award, end: false },
    { to: currentUser ? '/dashboard' : '/auth', label: currentUser ? 'Dashboard' : 'Sign In', icon: currentUser ? LayoutDashboard : User, end: false },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0A] text-[#F4F5F0]">
      {/* Clearly visible DEMO MODE disclosure bar (scrolls naturally so sticky height stays <= 15% on mobile) */}
      <div className="bg-[#191C17] border-b border-[#2A2F25] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="text-[#D6DBD0] leading-snug">
            <strong className="font-mono font-semibold text-[#C8FF00] mr-2">DEMO MODE</strong>
            <span>
              Interactive frontend preview with sample data. Simulated demo login only — no real authentication, payments, or automated fraud checks are active.
            </span>
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/profile"
              className="text-[#F4F5F0] hover:text-[#C8FF00] underline underline-offset-4 whitespace-nowrap transition-colors"
            >
              {currentUser ? `${currentUser.fullName} (${currentUser.role})` : 'Not signed in'}
            </Link>
            <Link
              to="/auth"
              className="text-[#C8FF00] hover:underline underline-offset-4 whitespace-nowrap font-medium"
            >
              Switch Demo Account
            </Link>
          </div>
        </div>
      </div>

      {/* Top Bar Contract: Exactly 3 zones, 1 row, single-element Brand Zone, 5 single-line nav links, 1 primary action */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#0B0C0A]/92 backdrop-blur-md border-b border-[#2A2F25]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-2xl font-extrabold tracking-tight text-[#F4F5F0] hover:text-[#C8FF00] transition-colors whitespace-nowrap shrink-0"
          >
            RUNNER&apos;S CLUB
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {desktopLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#F4F5F0] border-[#C8FF00]'
                      : 'text-[#A3A89E] border-transparent hover:text-[#F4F5F0]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <Link
              to={currentUser ? '/log-run' : '/auth'}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-semibold hover:bg-[#D6FF3D] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              {currentUser ? 'Log Run' : 'Join Club'}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#2A2F25] bg-[#0B0C0A] pb-24 md:pb-12 pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#2A2F25]">
            <div className="md:col-span-2 space-y-3">
              <Link
                to="/"
                className="font-display text-2xl font-extrabold tracking-tight text-[#F4F5F0]"
              >
                RUNNER&apos;S CLUB
              </Link>
              <p className="font-display text-sm tracking-wide text-[#C8FF00] font-semibold">
                RUN MORE. WIN MORE.
              </p>
              <p className="text-sm text-[#A3A89E] max-w-md leading-relaxed">
                Weekly sprints, monthly endurance ladders, distance and pace tracking, and open leaderboards built for dedicated road and trail runners.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#F4F5F0] mb-3">Platform</h4>
              <ul className="space-y-2.5 text-sm text-[#A3A89E]">
                <li>
                  <Link to="/competitions" className="hover:text-[#F4F5F0] transition-colors">
                    Competitions
                  </Link>
                </li>
                <li>
                  <Link to="/leaderboard" className="hover:text-[#F4F5F0] transition-colors">
                    Leaderboard
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-[#F4F5F0] transition-colors">
                    Runner Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/badges" className="hover:text-[#F4F5F0] transition-colors">
                    Badges & Achievements
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-[#F4F5F0] transition-colors">
                    Runner Profile
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#F4F5F0] transition-colors">
                    Admin Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#F4F5F0] mb-3">Club & Legal</h4>
              <ul className="space-y-2.5 text-sm text-[#A3A89E]">
                <li>
                  <Link to="/auth" className="hover:text-[#F4F5F0] transition-colors">
                    Demo Sign In / Register
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#F4F5F0] transition-colors">
                    Contact Club Support
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#F4F5F0] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#F4F5F0] transition-colors">
                    Terms of Participation
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6E7469]">
            <p>&copy; 2026 RUNNER&apos;S CLUB. All rights reserved.</p>
            <p>DEMO MODE · Frontend prototype ready for Supabase backend integration.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (Android thumb-zone optimized, <= 15% aggregate sticky height) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0C0A]/95 backdrop-blur-md border-t border-[#2A2F25] pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                    isActive ? 'text-[#C8FF00]' : 'text-[#A3A89E]'
                  }`
                }
              >
                <Icon className="w-5 h-5" strokeWidth={1.9} />
                <span className="text-[10px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-50"
        >
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-xl ${
              toast.tone === 'lime'
                ? 'bg-[#191C17] border-[#5B7034] text-[#F4F5F0]'
                : toast.tone === 'warning'
                ? 'bg-[#191C17] border-amber-500/60 text-[#F4F5F0]'
                : 'bg-[#191C17] border-[#2A2F25] text-[#F4F5F0]'
            }`}
          >
            <span className="text-sm font-medium leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#A3A89E] hover:text-[#F4F5F0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
