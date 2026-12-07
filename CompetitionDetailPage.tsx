import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus, ShieldAlert } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { ResilientImage } from '../components/ResilientImage';
import { formatDateRange, formatPace, getDaysRemaining } from '../utils/formatters';

export const CompetitionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    state,
    joinedCompetitionIds,
    currentUserActivities,
    toggleJoinCompetition,
    computeLeaderboard,
  } = useClub();

  const competition = useMemo(
    () => state.competitions.find((c) => c.id === id),
    [state.competitions, id]
  );

  const standings = useMemo(() => {
    if (!competition) return [];
    return computeLeaderboard({ competitionId: competition.id, timeframe: 'all' });
  }, [competition, computeLeaderboard]);

  if (!competition) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-display text-4xl font-bold text-[#F4F5F0]">
          Competition not found
        </h1>
        <p className="mt-3 text-sm text-[#A3A89E]">
          This competition may have been removed or the link is invalid.
        </p>
        <Link
          to="/competitions"
          className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Competitions</span>
        </Link>
      </div>
    );
  }

  const isJoined = joinedCompetitionIds.includes(competition.id);
  const daysLeft = getDaysRemaining(competition.endDate);
  const userProgressKm = currentUserActivities
    .filter((a) => a.competitionId === competition.id)
    .reduce((sum, a) => sum + a.distanceKm, 0);
  const progressPct = Math.min(
    100,
    Math.round((userProgressKm / competition.targetKm) * 100)
  );

  return (
    <div className="pb-16">
      {/* Competition Hero Banner */}
      <section className="relative border-b border-[#2A2F25] overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={competition.imageUrl}
            alt={competition.imageAlt}
            fallbackTitle={competition.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0A] via-[#0B0C0A]/75 to-[#0B0C0A]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <Link
            to="/competitions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6DBD0] hover:text-[#C8FF00] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Competitions</span>
          </Link>

          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#C8FF00] mb-2">
              <span className="capitalize">{competition.cadence} Competition</span>
              <span className="mx-2 text-[#6E7469]" aria-hidden="true">·</span>
              <span className="capitalize">{competition.category}</span>
              <span className="mx-2 text-[#6E7469]" aria-hidden="true">·</span>
              <span>{formatDateRange(competition.startDate, competition.endDate)}</span>
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
              {competition.title}
            </h1>
            <p className="mt-3 text-base text-[#D6DBD0] leading-relaxed">
              {competition.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {competition.status === 'active' || isJoined ? (
                <button
                  type="button"
                  onClick={() => void toggleJoinCompetition(competition.id)}
                  className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    isJoined
                      ? 'bg-[#252E1A] text-[#C8FF00] border border-[#5B7034] hover:bg-[#2F3B21]'
                      : 'bg-[#C8FF00] text-[#0B0C0A] hover:bg-[#D6FF3D]'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Enrolled in Competition</span>
                    </>
                  ) : (
                    <span>Join Free Competition</span>
                  )}
                </button>
              ) : (
                <span className="min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold bg-[#131512]/90 border border-[#2A2F25] text-[#A3A89E] inline-flex items-center">
                  {competition.status === 'upcoming'
                    ? 'Enrollment Opens When Active'
                    : 'Competition Closed'}
                </span>
              )}

              {competition.status === 'active' && (
                <Link
                  to={`/log-run?competition=${competition.id}`}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#131512]/90 border border-[#2A2F25] text-[#F4F5F0] text-sm font-semibold hover:border-[#5B7034] transition-colors inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 text-[#C8FF00]" />
                  <span>Log Activity for This Event</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-b border-[#2A2F25] bg-[#131512]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#A3A89E]">Target Distance</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#F4F5F0] mt-1">
              {competition.targetKm} km
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A3A89E]">Time Window</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#C8FF00] mt-1">
              {competition.status === 'active'
                ? `${daysLeft} days left`
                : competition.status === 'upcoming'
                ? 'Starts soon'
                : 'Closed'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A3A89E]">Participants</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#F4F5F0] mt-1">
              {competition.participantCount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A3A89E]">Club Finisher Crest</p>
            <p className="font-display text-xl font-bold text-[#F4F5F0] mt-1">
              {competition.badgeTitle}
            </p>
          </div>
        </div>
      </section>

      {/* Content Grid: Rules & Milestones + Event Standings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Your Progress Card */}
          {isJoined && (
            <section className="p-6 rounded-2xl bg-[#131512] border border-[#5B7034]/70">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                    Your Progress
                  </h2>
                  <p className="text-xs text-[#A3A89E] mt-0.5">
                    Logged kilometers linked to {competition.title}
                  </p>
                </div>
                <span className="font-mono text-xl font-semibold tabular-nums text-[#C8FF00]">
                  {progressPct}%
                </span>
              </div>
              <div className="mt-4 h-2.5 w-full rounded-full bg-[#0B0C0A] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C8FF00] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-3 font-mono text-xs tabular-nums text-[#D6DBD0]">
                {userProgressKm.toFixed(1)} km completed ·{' '}
                {Math.max(0, competition.targetKm - userProgressKm).toFixed(1)} km remaining
              </p>
            </section>
          )}

          {/* Rules & Scoring */}
          <section className="p-6 rounded-2xl bg-[#131512] border border-[#2A2F25] space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                Competition Rules &amp; Scoring
              </h2>
              <p className="text-xs text-[#A3A89E] mt-1">
                Reward: {competition.rewardSummary}
              </p>
            </div>

            <ol className="space-y-3.5 text-sm text-[#D6DBD0] leading-relaxed">
              {competition.rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#C8FF00] mt-1 shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>

            <div className="p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] flex items-start gap-3 text-xs text-[#A3A89E]">
              <ShieldAlert className="w-4 h-4 text-[#7C9450] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[#F4F5F0]">Honor-Based Logging:</strong> Logged running activities are self-reported by members and reviewed manually by club administrators. Automated GPS anti-cheat verification is not active.
              </p>
            </div>
          </section>

          {/* Milestones */}
          <section className="p-6 rounded-2xl bg-[#131512] border border-[#2A2F25]">
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0] mb-4">
              Distance Milestones
            </h2>
            <div className="divide-y divide-[#2A2F25]">
              {competition.milestones.map((m) => {
                const reached = userProgressKm >= m.targetKm;
                return (
                  <div
                    key={m.label}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F4F5F0]">{m.label}</p>
                      <p className="text-xs text-[#A3A89E]">{m.perk}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#F4F5F0]">
                        {m.targetKm} km
                      </p>
                      <p className={`text-xs ${reached ? 'text-[#C8FF00]' : 'text-[#6E7469]'}`}>
                        {reached ? 'Reached' : 'In progress'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Competition Leaderboard */}
        <aside className="lg:col-span-5 bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#2A2F25] flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                Event Standings
              </h2>
              <p className="text-xs text-[#A3A89E] mt-0.5">
                Ranked by distance logged to this event
              </p>
            </div>
            <Link
              to="/leaderboard"
              className="text-xs font-semibold text-[#C8FF00] hover:underline underline-offset-4"
            >
              All Standings
            </Link>
          </div>

          {standings.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-[#A3A89E]">
                No runs have been logged to this competition yet.
              </p>
              <Link
                to={`/log-run?competition=${competition.id}`}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-xs font-bold"
              >
                Be the First to Log a Run
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#2A2F25]/80">
              {standings.map((row) => (
                <div
                  key={row.userId}
                  className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                    row.isCurrentUser ? 'bg-[#191C17]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums w-6 shrink-0 ${
                        row.rank === 1 ? 'text-[#C8FF00]' : 'text-[#A3A89E]'
                      }`}
                    >
                      {String(row.rank).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F4F5F0] truncate">
                        {row.runnerName}
                        {row.isCurrentUser && (
                          <span className="ml-1.5 text-xs font-normal text-[#C8FF00]">(You)</span>
                        )}
                      </p>
                      <p className="text-xs text-[#A3A89E] truncate">
                        {row.city} · {row.runCount} {row.runCount === 1 ? 'run' : 'runs'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#F4F5F0]">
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
        </aside>
      </div>
    </div>
  );
};
