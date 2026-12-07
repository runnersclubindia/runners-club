import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { BRAND_IMAGES } from '../data/badges';
import { CompetitionCard } from '../components/CompetitionCard';
import { ResilientImage } from '../components/ResilientImage';
import { formatPace } from '../utils/formatters';

export const HomePage: React.FC = () => {
  const {
    state,
    currentUser,
    joinedCompetitionIds,
    currentUserActivities,
    loading,
    toggleJoinCompetition,
    computeLeaderboard,
  } = useClub();

  const featuredCompetitions = useMemo(
    () => state.competitions.filter((c) => c.status === 'active').slice(0, 3),
    [state.competitions]
  );

  const topFive = useMemo(
    () => computeLeaderboard({ timeframe: 'month' }).slice(0, 5),
    [computeLeaderboard]
  );

  const totalClubKm = useMemo(
    () =>
      state.activities
        .filter((a) => a.reviewStatus === 'approved')
        .reduce((sum, a) => sum + a.distanceKm, 0),
    [state.activities]
  );

  const totalEnrollments = useMemo(
    () => state.competitions.reduce((sum, c) => sum + c.participantCount, 0),
    [state.competitions]
  );

  const getUserProgressForComp = (compId: string) =>
    currentUserActivities
      .filter((a) => a.competitionId === compId)
      .reduce((sum, a) => sum + a.distanceKm, 0);

  return (
    <div>
      {/* 1. Hero Section — Full-bleed dark editorial campaign */}
      <section className="relative overflow-hidden border-b border-[#2A2F25]">
        <div className="absolute inset-0">
          <ResilientImage
            src={BRAND_IMAGES.hero}
            alt="Runner sprinting on a dark urban boulevard at dusk"
            fallbackTitle="RUNNER'S CLUB"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0A] via-[#0B0C0A]/82 to-[#0B0C0A]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0A] via-transparent to-[#0B0C0A]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-28 lg:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-sm font-medium text-[#C8FF00] tracking-wide mb-3">
              RUNNER&apos;S CLUB · Weekly &amp; Monthly Competitions
            </p>
            <h1 className="font-display font-extrabold text-[#F4F5F0] tracking-tight leading-[0.95] text-[clamp(3rem,8vw,5.5rem)] [text-wrap:balance]">
              RUN MORE.
              <br />
              <span className="text-[#C8FF00]">WIN MORE.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#D6DBD0] max-w-xl leading-relaxed">
              Compete in structured weekly sprints and monthly endurance ladders. Track every kilometer, compare splits on live leaderboards, and earn milestone crests alongside dedicated road and trail runners.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={currentUser ? '/dashboard' : '/register'}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>{currentUser ? 'Open Runner Dashboard' : 'Create Runner Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/competitions"
                className="min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold text-[#F4F5F0] bg-[#131512]/80 border border-[#2A2F25] hover:border-[#5B7034] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Browse Competitions</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Full-width Quantitative Club Proof Strip */}
      <section className="border-b border-[#2A2F25] bg-[#131512]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#F4F5F0]">
                {totalClubKm.toFixed(1)} km
              </p>
              <p className="text-xs text-[#A3A89E] mt-1">Total club distance logged</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#C8FF00]">
                {state.competitions.filter((c) => c.status === 'active').length} Active
              </p>
              <p className="text-xs text-[#A3A89E] mt-1">Weekly &amp; monthly open ladders</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#F4F5F0]">
                {totalEnrollments.toLocaleString()}
              </p>
              <p className="text-xs text-[#A3A89E] mt-1">Active competition enrollments</p>
            </div>
            <div>
              <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#F4F5F0]">
                100% Free
              </p>
              <p className="text-xs text-[#A3A89E] mt-1">Open participation · No paywalls</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Active Competitions Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#7C9450] mb-1.5">
              Weekly &amp; Monthly Challenges
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
              Active Running Competitions
            </h2>
          </div>
          <Link
            to="/competitions"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#C8FF00] hover:underline underline-offset-4 whitespace-nowrap"
          >
            <span>View all {state.competitions.length} competitions</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && featuredCompetitions.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#131512] border border-[#2A2F25] text-center text-sm text-[#A3A89E]">
            Loading active competitions...
          </div>
        ) : featuredCompetitions.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#131512] border border-[#2A2F25] text-center space-y-2">
            <p className="font-display text-2xl font-bold text-[#F4F5F0]">
              No active competitions yet
            </p>
            <p className="text-sm text-[#A3A89E]">
              Run <code className="font-mono text-[#C8FF00]">supabase/schema.sql</code> to seed starter competitions or publish one from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCompetitions.map((comp) => (
              <CompetitionCard
                key={comp.id}
                competition={comp}
                isJoined={joinedCompetitionIds.includes(comp.id)}
                userProgressKm={getUserProgressForComp(comp.id)}
                onToggleJoin={(id) => void toggleJoinCompetition(id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. How It Works — Editorial Numbered Flow + Live Leaderboard Snapshot */}
      <section className="border-y border-[#2A2F25] bg-[#131512]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial 3-Step Mechanism */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="text-xs font-medium text-[#7C9450] mb-1.5">Club Cadence</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
                  Built for Consistent Weekly Mileage
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#A3A89E] leading-relaxed">
                  Skip cluttered social feeds. Pick your weekly or monthly distance block, log your sessions in seconds on mobile, and watch your ranking climb.
                </p>
              </div>

              <div className="space-y-6">
                <div className="pt-5 border-t border-[#2A2F25]">
                  <h3 className="font-display text-xl font-bold text-[#F4F5F0]">
                    01. Enter Free Weekly &amp; Monthly Blocks
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A3A89E] leading-relaxed">
                    Join distance sprints, elevation climbs, or consistency streaks tailored to road, track, or trail athletes.
                  </p>
                </div>
                <div className="pt-5 border-t border-[#2A2F25]">
                  <h3 className="font-display text-xl font-bold text-[#F4F5F0]">
                    02. Log Distance, Splits &amp; Elevation
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A3A89E] leading-relaxed">
                    Submit runs from your phone in under 20 seconds with automatic pace calculation and instant chart updates.
                  </p>
                </div>
                <div className="pt-5 border-t border-[#2A2F25]">
                  <h3 className="font-display text-xl font-bold text-[#F4F5F0]">
                    03. Climb Standings &amp; Earn Crests
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A3A89E] leading-relaxed">
                    Every qualifying kilometer updates the Open and Masters 40+ leaderboards and unlocks digital milestone badges.
                  </p>
                </div>
              </div>
            </div>

            {/* Adjacent Proof: Live Monthly Leaderboard Snapshot */}
            <div className="lg:col-span-7 bg-[#0B0C0A] border border-[#2A2F25] rounded-2xl overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-[#2A2F25] flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#F4F5F0]">
                    Monthly Overall Standings
                  </h3>
                  <p className="text-xs text-[#A3A89E] mt-0.5">
                    Live club rankings synced with Supabase
                  </p>
                </div>
                <Link
                  to="/leaderboard"
                  className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Full Leaderboard
                </Link>
              </div>

              {topFive.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-[#A3A89E]">
                    No activities logged this month yet. Sign in and record your first run to claim #1.
                  </p>
                  <Link
                    to={currentUser ? '/log-run' : '/register'}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-xs font-bold"
                  >
                    {currentUser ? 'Log First Run' : 'Join & Log a Run'}
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#2A2F25]/80">
                  {topFive.map((row) => (
                    <div
                      key={row.userId}
                      className={`px-5 sm:px-6 py-4 flex items-center justify-between gap-4 ${
                        row.isCurrentUser ? 'bg-[#191C17]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`font-mono text-sm font-semibold tabular-nums w-6 shrink-0 ${
                            row.rank === 1
                              ? 'text-[#C8FF00]'
                              : row.rank <= 3
                              ? 'text-[#F4F5F0]'
                              : 'text-[#6E7469]'
                          }`}
                        >
                          {String(row.rank).padStart(2, '0')}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-[#191C17] border border-[#2A2F25] flex items-center justify-center font-mono text-xs font-semibold text-[#F4F5F0] shrink-0">
                          {row.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#F4F5F0] truncate">
                            {row.runnerName}
                            {row.isCurrentUser && (
                              <span className="ml-2 text-xs font-normal text-[#C8FF00]">(You)</span>
                            )}
                          </p>
                          <p className="text-xs text-[#A3A89E] truncate">
                            {row.city} · {row.division} · {row.runCount}{' '}
                            {row.runCount === 1 ? 'run' : 'runs'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-base font-semibold tabular-nums text-[#F4F5F0]">
                          {row.totalDistanceKm.toFixed(1)} km
                        </p>
                        <p className="font-mono text-xs tabular-nums text-[#A3A89E]">
                          {formatPace(row.avgPaceSecPerKm)} /km
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 sm:px-6 bg-[#131512] border-t border-[#2A2F25] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#A3A89E]">
                  Every logged kilometer updates your rank automatically.
                </p>
                <Link
                  to="/log-run"
                  className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Submit a Run &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Final Conversion Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="bg-[#191C17] border border-[#2A2F25] rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#C8FF00] mb-2">
              Open Club Access · Free Entry
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
              Ready to stack your next 30 kilometers?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A3A89E] leading-relaxed">
              Create your runner profile, enroll in an active competition, and track your distance, pace, and achievements in one place.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={currentUser ? '/log-run' : '/register'}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>{currentUser ? 'Log a Run Now' : 'Join RUNNER\'S CLUB'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/competitions"
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#131512] border border-[#2A2F25] text-[#F4F5F0] text-sm font-semibold hover:border-[#5B7034] transition-colors inline-flex items-center whitespace-nowrap"
            >
              View Competitions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
