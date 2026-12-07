import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { CompetitionCard } from '../components/CompetitionCard';
import { CompetitionCadence, CompetitionStatus } from '../types';

export const CompetitionsPage: React.FC = () => {
  const { state, joinedCompetitionIds, currentUserActivities, toggleJoinCompetition } = useClub();

  const [cadenceFilter, setCadenceFilter] = useState<'all' | CompetitionCadence>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CompetitionStatus>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.competitions.filter((comp) => {
      if (cadenceFilter !== 'all' && comp.cadence !== cadenceFilter) return false;
      if (statusFilter !== 'all' && comp.status !== statusFilter) return false;
      if (q) {
        const hay = `${comp.title} ${comp.subtitle} ${comp.category} ${comp.badgeTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.competitions, cadenceFilter, statusFilter, search]);

  const getUserProgress = (compId: string) =>
    currentUserActivities
      .filter((a) => a.competitionId === compId)
      .reduce((sum, a) => sum + a.distanceKm, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2A2F25]">
        <div>
          <p className="text-xs font-medium text-[#C8FF00] mb-2">
            Free Open Entry · Weekly & Monthly Formats
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0] [text-wrap:balance]">
            RUNNING COMPETITIONS
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#A3A89E] max-w-2xl leading-relaxed">
            Enroll in weekly volume sprints or monthly endurance ladders. Join any competition for free to link your logged runs directly to its standings.
          </p>
        </div>

        <div className="w-full lg:w-80 relative">
          <Search className="w-4 h-4 text-[#6E7469] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search competitions..."
            aria-label="Search competitions"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#131512] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
          />
        </div>
      </div>

      {/* Interactive Filter Bars */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#131512] border border-[#2A2F25]">
            {(['all', 'weekly', 'monthly'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCadenceFilter(item)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  cadenceFilter === item
                    ? 'bg-[#C8FF00] text-[#0B0C0A]'
                    : 'text-[#A3A89E] hover:text-[#F4F5F0]'
                }`}
              >
                {item === 'all' ? 'All Cadences' : item}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#131512] border border-[#2A2F25]">
            {(['all', 'active', 'upcoming', 'completed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#252E1A] text-[#C8FF00]'
                    : 'text-[#A3A89E] hover:text-[#F4F5F0]'
                }`}
              >
                {status === 'all' ? 'All Status' : status}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#A3A89E] font-mono tabular-nums">
          Showing {filtered.length} of {state.competitions.length} competitions
        </p>
      </div>

      {/* Competitions Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 p-10 rounded-2xl bg-[#131512] border border-[#2A2F25] text-center">
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            No matching competitions
          </h2>
          <p className="mt-2 text-sm text-[#A3A89E]">
            Try clearing your search query or switching the cadence filter back to All.
          </p>
          <button
            type="button"
            onClick={() => {
              setCadenceFilter('all');
              setStatusFilter('all');
              setSearch('');
            }}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#191C17] border border-[#5B7034] text-sm font-semibold text-[#C8FF00] hover:bg-[#252E1A] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((comp) => (
            <CompetitionCard
              key={comp.id}
              competition={comp}
              isJoined={joinedCompetitionIds.includes(comp.id)}
              userProgressKm={getUserProgress(comp.id)}
              onToggleJoin={(id) => void toggleJoinCompetition(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
