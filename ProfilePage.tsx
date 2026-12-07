import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LogOut, Save, ShieldCheck } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { BADGE_DEFINITIONS } from '../data/badges';
import { RunTerrain, RunnerDivision } from '../types';
import { formatDateShort, formatDuration, formatPace } from '../utils/formatters';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    authLoading,
    currentUserActivities,
    joinedCompetitionIds,
    updateProfile,
    signOut,
  } = useClub();

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [city, setCity] = useState(currentUser?.city ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [weeklyGoalKm, setWeeklyGoalKm] = useState(
    String(currentUser?.weeklyGoalKm ?? 30)
  );
  const [monthlyGoalKm, setMonthlyGoalKm] = useState(
    String(currentUser?.monthlyGoalKm ?? 120)
  );
  const [preferredTerrain, setPreferredTerrain] = useState<RunTerrain>(
    currentUser?.preferredTerrain ?? 'Road'
  );
  const [division, setDivision] = useState<RunnerDivision>(
    currentUser?.division ?? 'Open'
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setFullName(currentUser.fullName);
    setCity(currentUser.city);
    setBio(currentUser.bio);
    setWeeklyGoalKm(String(currentUser.weeklyGoalKm));
    setMonthlyGoalKm(String(currentUser.monthlyGoalKm));
    setPreferredTerrain(currentUser.preferredTerrain);
    setDivision(currentUser.division);
  }, [currentUser]);

  const totals = useMemo(() => {
    const distance = currentUserActivities.reduce((s, a) => s + a.distanceKm, 0);
    const seconds = currentUserActivities.reduce(
      (s, a) => s + a.durationSeconds,
      0
    );
    const elevation = currentUserActivities.reduce(
      (s, a) => s + a.elevationGainM,
      0
    );
    return {
      distance,
      seconds,
      elevation,
      avgPace: distance > 0 ? seconds / distance : 0,
    };
  }, [currentUserActivities]);

  const earnedBadges = useMemo(
    () =>
      BADGE_DEFINITIONS.filter(
        (b) => b.evaluate(currentUserActivities, joinedCompetitionIds).unlocked
      ),
    [currentUserActivities, joinedCompetitionIds]
  );

  if (authLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-[#A3A89E]">
        Loading profile...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <p className="text-xs font-medium text-[#C8FF00]">RUNNER PROFILE</p>
        <h1 className="font-display text-4xl font-bold text-[#F4F5F0]">
          Sign in to manage your profile
        </h1>
        <p className="text-sm text-[#A3A89E]">
          Sign in or register an account to set distance targets, view career stats, and manage your athlete bio.
        </p>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold"
        >
          <span>Sign In / Register</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      fullName: fullName.trim() || currentUser.fullName,
      city: city.trim() || currentUser.city,
      bio: bio.trim(),
      weeklyGoalKm: Math.max(5, parseInt(weeklyGoalKm, 10) || 30),
      monthlyGoalKm: Math.max(20, parseInt(monthlyGoalKm, 10) || 120),
      preferredTerrain,
      division,
    });
    setSaving(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Runner Identity Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#131512] border border-[#2A2F25] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#252E1A] border border-[#5B7034] flex items-center justify-center font-mono text-xl font-bold text-[#C8FF00] shrink-0">
            {currentUser.initials}
          </div>
          <div>
            <p className="text-xs text-[#A3A89E]">
              <span>{currentUser.handle}</span>
              <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
              <span>{currentUser.city || 'Global Club'}</span>
              <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
              <span className="capitalize text-[#C8FF00]">{currentUser.role}</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F4F5F0] mt-0.5">
              {currentUser.fullName}
            </h1>
            <p className="text-xs text-[#6E7469] mt-1">
              {currentUser.email ? `${currentUser.email} · ` : ''}
              Member since {formatDateShort(currentUser.joinedDate)} · {currentUser.division}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser.role === 'admin' && (
            <Link
              to="/admin"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#252E1A] border border-[#5B7034] text-xs font-semibold text-[#C8FF00] hover:bg-[#2F3B21] transition-colors flex items-center"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-xs font-medium text-[#A3A89E] hover:text-[#F4F5F0] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Career Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Logged Distance</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {totals.distance.toFixed(1)} km
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Active Time</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {formatDuration(totals.seconds)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Average Pace</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#C8FF00] mt-1">
            {formatPace(totals.avgPace)} /km
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Earned Crests</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {earnedBadges.length} / {BADGE_DEFINITIONS.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editable Profile & Goal Preferences */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#131512] border border-[#2A2F25] space-y-5"
        >
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
              Profile &amp; Training Goals
            </h2>
            <p className="text-xs text-[#A3A89E] mt-0.5">
              Changes save directly to your profile in Supabase and update your Dashboard rings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="block text-xs font-medium text-[#D6DBD0]">
                Runner Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-city" className="block text-xs font-medium text-[#D6DBD0]">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-bio" className="block text-xs font-medium text-[#D6DBD0]">
              Athlete Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-wk-goal" className="block text-xs font-medium text-[#D6DBD0]">
                Weekly Target (km)
              </label>
              <input
                id="prof-wk-goal"
                type="number"
                min="5"
                max="500"
                value={weeklyGoalKm}
                onChange={(e) => setWeeklyGoalKm(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-mo-goal" className="block text-xs font-medium text-[#D6DBD0]">
                Monthly Target (km)
              </label>
              <input
                id="prof-mo-goal"
                type="number"
                min="20"
                max="2000"
                value={monthlyGoalKm}
                onChange={(e) => setMonthlyGoalKm(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-terrain" className="block text-xs font-medium text-[#D6DBD0]">
                Preferred Surface
              </label>
              <select
                id="prof-terrain"
                value={preferredTerrain}
                onChange={(e) => setPreferredTerrain(e.target.value as RunTerrain)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              >
                <option value="Road">Road</option>
                <option value="Trail">Trail</option>
                <option value="Track">Track</option>
                <option value="Treadmill">Treadmill</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-division" className="block text-xs font-medium text-[#D6DBD0]">
                Division
              </label>
              <select
                id="prof-division"
                value={division}
                onChange={(e) => setDivision(e.target.value as RunnerDivision)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              >
                <option value="Open">Open</option>
                <option value="Masters 40+">Masters 40+</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] disabled:opacity-50 transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Settings'}</span>
          </button>
        </form>

        {/* Earned Badges & Account Security */}
        <div className="lg:col-span-5 space-y-6">
          <section className="p-6 rounded-2xl bg-[#131512] border border-[#2A2F25] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                Earned Achievements
              </h2>
              <Link
                to="/badges"
                className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4"
              >
                View All
              </Link>
            </div>

            {earnedBadges.length === 0 ? (
              <p className="text-sm text-[#A3A89E]">
                Log your first runs to begin unlocking club milestone crests.
              </p>
            ) : (
              <div className="divide-y divide-[#2A2F25]">
                {earnedBadges.map((b) => (
                  <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F4F5F0]">{b.title}</p>
                      <p className="text-xs text-[#A3A89E]">{b.requirementLabel}</p>
                    </div>
                    <span className="text-xs font-medium text-[#C8FF00]">Earned</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="p-6 rounded-2xl bg-[#191C17] border border-[#2A2F25] space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8FF00]" />
              <h2 className="font-display text-xl font-bold text-[#F4F5F0]">
                Account Protection
              </h2>
            </div>
            <p className="text-xs text-[#A3A89E] leading-relaxed">
              Your profile and activity logs are protected by Supabase Row Level Security. Only your signed-in account can edit your goals or delete your logged sessions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
