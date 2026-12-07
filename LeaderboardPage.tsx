import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { RunnerDivision } from '../types';
import { formatDuration, formatPace } from '../utils/formatters';

export const LeaderboardPage: React.FC = () => {
  const { state, computeLeaderboard } = useClub();

  const [competitionId, setCompetitionId] = useState<string>('all');
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('month');
  const [division, setDivision] = useState<'All' | RunnerDivision>('All');
  const [search, setSearch] = useState('');

  const rankings = useMemo(
    () => computeLeaderboard({ competitionId, timeframe, division, search }),
    [computeLeaderboard, competitionId, timeframe, division, search]
  );

  const podium = rankings.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2A2F25]">
        <div>
          <p className="text-xs font-medium text-[#C8FF00] mb-2">
            Live Calculated Standings · Open &amp; Masters 40+
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
            CLUB LEADERBOARD
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#A3A89E] max-w-2xl">
            Ranked by total distance logged, with average pace as the tie-breaker. Log a new run to watch your live position shift immediately.
          </p>
        </div>

        <Link
          to="/log-run"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] transition-colors inline-flex items-center justify-center whitespace-nowrap self-start lg:self-auto"
        >
          Log Run to Climb
        </Link>
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-[#6E7469] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search runner or city..."
            aria-label="Search runner or city"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#131512] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
          />
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Filter by competition"
            value={competitionId}
            onChange={(e) => setCompetitionId(e.target.value)}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#131512] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
          >
            <option value="all">All Competitions Combined</option>
            {state.competitions.map((comp) => (
              <option key={comp.id} value={comp.id}>
                {comp.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 flex flex-wrap items-center gap-2 justify-start md:justify-end">
          <div className="inline-flex p-1 rounded-xl bg-[#131512] border border-[#2A2F25]">
            {(['week', 'month', 'all'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  timeframe === tf
                    ? 'bg-[#C8FF00] text-[#0B0C0A]'
                    : 'text-[#A3A89E] hover:text-[#F4F5F0]'
                }`}
              >
                {tf === 'week' ? '7D' : tf === 'month' ? 'Month' : 'All'}
              </button>
            ))}
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#131512] border border-[#2A2F25]">
            {(['All', 'Open', 'Masters 40+'] as const).map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivision(div)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  division === div
                    ? 'bg-[#252E1A] text-[#C8FF00]'
                    : 'text-[#A3A89E] hover:text-[#F4F5F0]'
                }`}
              >
                {div === 'Masters 40+' ? '40+' : div}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      {podium.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {podium.map((entry) => (
            <div
              key={entry.userId}
              className={`p-5 rounded-2xl border ${
                entry.rank === 1
                  ? 'bg-[#191C17] border-[#5B7034]'
                  : 'bg-[#131512] border-[#2A2F25]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-xs font-semibold ${
                    entry.rank === 1 ? 'text-[#C8FF00]' : 'text-[#A3A89E]'
                  }`}
                >
                  Rank #{entry.rank} · {entry.division}
                </span>
                <span className="font-mono text-xs text-[#A3A89E] tabular-nums">
                  {entry.runCount} {entry.runCount === 1 ? 'run' : 'runs'}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0B0C0A] border border-[#2A2F25] flex items-center justify-center font-mono text-sm font-bold text-[#C8FF00] shrink-0">
                  {entry.initials}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-bold text-[#F4F5F0] truncate">
                    {entry.runnerName}
                    {entry.isCurrentUser && (
                      <span className="ml-2 font-sans text-xs font-medium text-[#C8FF00]">
                        (You)
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[#A3A89E] truncate">
                    {entry.city} · {entry.handle}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#2A2F25] grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div>
                  <p className="text-[11px] font-sans text-[#6E7469]">Distance</p>
                  <p className="text-base font-bold text-[#F4F5F0]">
                    {entry.totalDistanceKm.toFixed(1)} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-sans text-[#6E7469]">Avg Pace</p>
                  <p className="text-base font-bold text-[#C8FF00]">
                    {formatPace(entry.avgPaceSecPerKm)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-sans text-[#6E7469]">Climb</p>
                  <p className="text-base font-semibold text-[#D6DBD0]">
                    {entry.totalElevationM} m
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
        {rankings.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-display text-2xl font-bold text-[#F4F5F0]">No matching standings</p>
            <p className="text-sm text-[#A3A89E]">
              Try selecting &ldquo;All Competitions Combined&rdquo; or broadening the timeframe.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2A2F25] text-xs font-medium text-[#A3A89E] bg-[#0B0C0A]/60">
                  <th className="py-3.5 pl-5 pr-3">Rank</th>
                  <th className="py-3.5 px-3">Runner</th>
                  <th className="py-3.5 px-3 hidden sm:table-cell">Division</th>
                  <th className="py-3.5 px-3 text-right">Distance</th>
                  <th className="py-3.5 px-3 text-right">Avg Pace</th>
                  <th className="py-3.5 px-3 text-right hidden md:table-cell">Total Time</th>
                  <th className="py-3.5 pl-3 pr-5 text-right hidden sm:table-cell">Elevation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2F25]/80 text-sm">
                {rankings.map((row) => (
                  <tr
                    key={row.userId}
                    className={`transition-colors ${
                      row.isCurrentUser ? 'bg-[#191C17]' : 'hover:bg-[#191C17]/50'
                    }`}
                  >
                    <td className="py-4 pl-5 pr-3 font-mono font-semibold tabular-nums">
                      <span className={row.rank <= 3 ? 'text-[#C8FF00]' : 'text-[#A3A89E]'}>
                        {String(row.rank).padStart(2, '0')}
                      </span>
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#0B0C0A] border border-[#2A2F25] flex items-center justify-center font-mono text-[11px] font-semibold text-[#F4F5F0] shrink-0">
                          {row.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F4F5F0] truncate">
                            {row.runnerName}
                            {row.isCurrentUser && (
                              <span className="ml-1.5 text-xs font-normal text-[#C8FF00]">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#A3A89E] truncate">
                            {row.city} · {row.runCount} {row.runCount === 1 ? 'run' : 'runs'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-3 text-xs text-[#A3A89E] hidden sm:table-cell">
                      {row.division}
                    </td>
                    <td className="py-4 px-3 text-right font-mono font-semibold tabular-nums text-[#F4F5F0]">
                      {row.totalDistanceKm.toFixed(1)} km
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-[#C8FF00]">
                      {formatPace(row.avgPaceSecPerKm)} /km
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-[#D6DBD0] hidden md:table-cell">
                      {formatDuration(row.totalDurationSeconds)}
                    </td>
                    <td className="py-4 pl-3 pr-5 text-right font-mono tabular-nums text-[#A3A89E] hidden sm:table-cell">
                      {row.totalElevationM} m
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
