import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { BADGE_DEFINITIONS } from '../data/badges';
import { ProgressRing } from '../components/ProgressRing';
import { DistanceTimeChart } from '../components/DistanceTimeChart';
import {
  formatDateShort,
  formatDuration,
  formatDurationCompact,
  formatPace,
  getCurrentMonthPrefix,
  getDaysAgoISO,
  toLocalISODate,
} from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const {
    state,
    currentUser,
    authLoading,
    joinedCompetitionIds,
    currentUserActivities,
    deleteActivity,
    computeLeaderboard,
  } = useClub();

  const [selectedDay, setSelectedDay] = useState<string>('all');

  const recentDates = useMemo(() => {
    const items: { date: string; day: string; num: string }[] = [
      { date: 'all', day: 'All', num: 'Runs' },
    ];
    for (let offset = 4; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      items.push({
        date: toLocalISODate(d),
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        num: String(d.getDate()),
      });
    }
    return items;
  }, []);

  const stats = useMemo(() => {
    const weekCutoff = getDaysAgoISO(6);
    const monthPrefix = getCurrentMonthPrefix();
    const totalDistance = currentUserActivities.reduce((s, a) => s + a.distanceKm, 0);
    const monthlyDistance = currentUserActivities
      .filter((a) => a.date.startsWith(monthPrefix))
      .reduce((s, a) => s + a.distanceKm, 0);
    const totalSeconds = currentUserActivities.reduce(
      (s, a) => s + a.durationSeconds,
      0
    );
    const totalElevation = currentUserActivities.reduce(
      (s, a) => s + a.elevationGainM,
      0
    );
    const weeklyDistance = currentUserActivities
      .filter((a) => a.date >= weekCutoff)
      .reduce((s, a) => s + a.distanceKm, 0);
    const avgPace = totalDistance > 0 ? totalSeconds / totalDistance : 0;

    return {
      totalDistance,
      monthlyDistance,
      totalSeconds,
      totalElevation,
      weeklyDistance,
      avgPace,
    };
  }, [currentUserActivities]);

  const earnedBadgeCount = useMemo(
    () =>
      BADGE_DEFINITIONS.filter(
        (b) => b.evaluate(currentUserActivities, joinedCompetitionIds).unlocked
      ).length,
    [currentUserActivities, joinedCompetitionIds]
  );

  const userRank = useMemo(() => {
    const board = computeLeaderboard({ timeframe: 'month' });
    return board.find((r) => r.userId === currentUser?.id)?.rank ?? null;
  }, [computeLeaderboard, currentUser]);

  const joinedCompetitions = useMemo(
    () => state.competitions.filter((c) => joinedCompetitionIds.includes(c.id)),
    [state.competitions, joinedCompetitionIds]
  );

  const visibleActivities = useMemo(() => {
    if (selectedDay === 'all') return currentUserActivities;
    return currentUserActivities.filter((a) => a.date === selectedDay);
  }, [currentUserActivities, selectedDay]);

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-[#A3A89E]">
        Loading your runner dashboard...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <p className="text-xs font-medium text-[#C8FF00]">RUNNER DASHBOARD</p>
        <h1 className="font-display text-4xl font-bold text-[#F4F5F0]">
          Sign in to open your Runner Dashboard
        </h1>
        <p className="text-sm text-[#A3A89E]">
          Sign in or register your runner account to track weekly mileage, pace trends, and competition progress.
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

  const weeklyGoalPct = Math.min(
    100,
    Math.round((stats.weeklyDistance / Math.max(1, currentUser.weeklyGoalKm)) * 100)
  );
  const monthlyGoalPct = Math.min(
    100,
    Math.round((stats.monthlyDistance / Math.max(1, currentUser.monthlyGoalKm)) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#2A2F25]">
        <div>
          <p className="text-xs font-medium text-[#A3A89E]">
            <span>{currentUser.city || 'Global Club'}</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span>{currentUser.division}</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span className="text-[#C8FF00]">
              {userRank ? `Rank #${userRank} this month` : 'Log a run to rank'}
            </span>
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0] mt-1">
            {currentUser.fullName}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/log-run"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Log Run</span>
          </Link>
          <Link
            to="/profile"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#131512] border border-[#2A2F25] text-sm font-medium text-[#F4F5F0] hover:border-[#5B7034] transition-colors whitespace-nowrap flex items-center"
          >
            Edit Goals
          </Link>
        </div>
      </div>

      {/* Top 2x2 Mobile / 4-col Desktop Stat Summary Cards with SVG Rings */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#131512] border border-[#2A2F25] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#A3A89E]">Last 7 Days</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
              {stats.weeklyDistance.toFixed(1)}
              <span className="text-xs font-normal text-[#A3A89E] ml-1">km</span>
            </p>
            <p className="text-[11px] text-[#6E7469] font-mono tabular-nums mt-0.5">
              Goal: {currentUser.weeklyGoalKm} km
            </p>
          </div>
          <ProgressRing percent={weeklyGoalPct} size={52} strokeWidth={4.5} />
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#131512] border border-[#2A2F25] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#A3A89E]">This Month</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
              {stats.monthlyDistance.toFixed(1)}
              <span className="text-xs font-normal text-[#A3A89E] ml-1">km</span>
            </p>
            <p className="text-[11px] text-[#6E7469] font-mono tabular-nums mt-0.5">
              Goal: {currentUser.monthlyGoalKm} km
            </p>
          </div>
          <ProgressRing percent={monthlyGoalPct} size={52} strokeWidth={4.5} />
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Average Pace</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#C8FF00] mt-1">
            {formatPace(stats.avgPace)}
            <span className="text-xs font-normal text-[#A3A89E] ml-1">/km</span>
          </p>
          <p className="text-[11px] text-[#6E7469] font-mono tabular-nums mt-1">
            {formatDuration(stats.totalSeconds)} total time
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Elevation &amp; Badges</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {stats.totalElevation}
            <span className="text-xs font-normal text-[#A3A89E] ml-1">m</span>
          </p>
          <Link
            to="/badges"
            className="text-[11px] text-[#C8FF00] hover:underline underline-offset-4 mt-1 inline-block font-mono tabular-nums"
          >
            {earnedBadgeCount} / {BADGE_DEFINITIONS.length} badges earned
          </Link>
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Columns: Distance & Time Chart + Recent Activity Feed */}
        <div className="lg:col-span-8 space-y-8">
          <DistanceTimeChart activities={currentUserActivities} />

          {/* Recent Running Activities with Horizontal Date Scroller */}
          <section className="bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#2A2F25] space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                    Recent Activity Log
                  </h2>
                  <p className="text-xs text-[#A3A89E] mt-0.5">
                    Tap a date to filter sessions · {currentUserActivities.length} logged runs
                  </p>
                </div>
                <Link
                  to="/log-run"
                  className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  + Add Run
                </Link>
              </div>

              {/* Horizontal Date Scroller */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {recentDates.map((d) => {
                  const active = selectedDay === d.date;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => setSelectedDay(d.date)}
                      className={`min-h-[44px] min-w-[56px] px-3 py-1.5 rounded-xl text-center transition-colors shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#C8FF00] text-[#0B0C0A]'
                          : 'bg-[#0B0C0A] border border-[#2A2F25] text-[#A3A89E] hover:text-[#F4F5F0]'
                      }`}
                    >
                      <span className="block text-[10px] font-medium leading-none">{d.day}</span>
                      <span className="block font-mono text-xs font-bold mt-1 leading-none">
                        {d.num}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleActivities.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-[#A3A89E]">
                  {selectedDay === 'all'
                    ? 'You have not logged any runs yet.'
                    : 'No runs logged on this date.'}
                </p>
                {selectedDay !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => setSelectedDay('all')}
                    className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Show all logged runs
                  </button>
                ) : (
                  <Link
                    to="/log-run"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-xs font-bold"
                  >
                    Log Your First Run
                  </Link>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#2A2F25]/80">
                {visibleActivities.map((act) => {
                  const pace =
                    act.distanceKm > 0 ? act.durationSeconds / act.distanceKm : 0;
                  const comp = state.competitions.find(
                    (c) => c.id === act.competitionId
                  );
                  return (
                    <div
                      key={act.id}
                      className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#191C17]/60 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#F4F5F0] truncate">
                            {act.title}
                          </h3>
                        </div>
                        <p className="text-xs text-[#A3A89E] mt-1">
                          <span>{formatDateShort(act.date)}</span>
                          <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                          <span>{act.terrain}</span>
                          {comp && (
                            <>
                              <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                              <span className="text-[#7C9450]">{comp.title}</span>
                            </>
                          )}
                          <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                          <span
                            className={
                              act.reviewStatus === 'approved'
                                ? 'text-[#C8FF00]'
                                : act.reviewStatus === 'pending'
                                ? 'text-amber-300'
                                : 'text-red-400'
                            }
                          >
                            {act.reviewStatus === 'approved'
                              ? 'Approved'
                              : act.reviewStatus === 'pending'
                              ? 'Pending review'
                              : 'Flagged'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                        <div className="flex items-center gap-4 font-mono tabular-nums text-right">
                          <div>
                            <p className="text-sm font-semibold text-[#F4F5F0]">
                              {act.distanceKm.toFixed(1)} km
                            </p>
                            <p className="text-[11px] text-[#A3A89E]">
                              {formatDurationCompact(act.durationSeconds)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#C8FF00]">
                              {formatPace(pace)}
                            </p>
                            <p className="text-[11px] text-[#A3A89E]">/km</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => void deleteActivity(act.id)}
                          aria-label={`Delete ${act.title}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#6E7469] hover:text-red-400 hover:bg-[#0B0C0A] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right 4 Columns: Active Joined Competitions + Personal Bests */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-[#131512] border border-[#2A2F25] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                Joined Competitions
              </h2>
              <Link
                to="/competitions"
                className="text-xs font-medium text-[#C8FF00] hover:underline underline-offset-4"
              >
                Explore
              </Link>
            </div>

            {joinedCompetitions.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-[#A3A89E]">
                  You haven&apos;t joined a competition yet.
                </p>
                <Link
                  to="/competitions"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-xs font-bold"
                >
                  Browse Open Challenges
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {joinedCompetitions.map((comp) => {
                  const km = currentUserActivities
                    .filter((a) => a.competitionId === comp.id)
                    .reduce((s, a) => s + a.distanceKm, 0);
                  const pct = Math.min(100, Math.round((km / comp.targetKm) * 100));
                  return (
                    <Link
                      key={comp.id}
                      to={`/competitions/${comp.id}`}
                      className="block p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] hover:border-[#5B7034] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#F4F5F0]">{comp.title}</p>
                          <p className="text-xs text-[#A3A89E] mt-0.5 capitalize">
                            {comp.cadence} · Target {comp.targetKm} km
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#6E7469] shrink-0 mt-0.5" />
                      </div>
                      <div className="mt-3 space-y-1.5">
                        <div className="flex justify-between font-mono text-xs tabular-nums">
                          <span className="text-[#D6DBD0]">{km.toFixed(1)} km</span>
                          <span className="text-[#C8FF00]">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#191C17] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C8FF00]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-[#131512] border border-[#2A2F25] rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0] mb-4">
              Personal Bests
            </h2>
            <div className="divide-y divide-[#2A2F25]">
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#A3A89E]">5K Road</span>
                <span className="font-mono font-semibold tabular-nums text-[#F4F5F0]">
                  {currentUser.personalBests.fiveK}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#A3A89E]">10K Road</span>
                <span className="font-mono font-semibold tabular-nums text-[#F4F5F0]">
                  {currentUser.personalBests.tenK}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#A3A89E]">Half Marathon</span>
                <span className="font-mono font-semibold tabular-nums text-[#F4F5F0]">
                  {currentUser.personalBests.halfMarathon}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between text-sm">
                <span className="text-[#A3A89E]">Longest Logged Run</span>
                <span className="font-mono font-semibold tabular-nums text-[#C8FF00]">
                  {currentUser.personalBests.longestRunKm.toFixed(1)} km
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
