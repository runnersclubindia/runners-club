import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { Competition } from '../types';
import { formatDateRange, getDaysRemaining } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface CompetitionCardProps {
  competition: Competition;
  isJoined: boolean;
  userProgressKm?: number;
  onToggleJoin: (competitionId: string) => void;
}

export const CompetitionCard: React.FC<CompetitionCardProps> = ({
  competition,
  isJoined,
  userProgressKm = 0,
  onToggleJoin,
}) => {
  const daysLeft = getDaysRemaining(competition.endDate);
  const progressPct = Math.min(100, Math.round((userProgressKm / competition.targetKm) * 100));
  const cadenceLabel = competition.cadence === 'weekly' ? 'Weekly' : 'Monthly';
  const statusLabel =
    competition.status === 'active'
      ? `${daysLeft}d left`
      : competition.status === 'upcoming'
      ? 'Upcoming'
      : 'Completed';

  return (
    <article className="group flex flex-col bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden transition-colors duration-200 hover:border-[#5B7034]">
      <Link
        to={`/competitions/${competition.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#191C17]"
      >
        <ResilientImage
          src={competition.imageUrl}
          alt={competition.imageAlt}
          fallbackTitle={competition.title}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0A] via-[#0B0C0A]/30 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
          <p className="text-xs font-medium text-[#D6DBD0]">
            <span>{cadenceLabel}</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span className="capitalize">{competition.category}</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span className={competition.status === 'active' ? 'text-[#C8FF00]' : 'text-[#A3A89E]'}>
              {statusLabel}
            </span>
          </p>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#F4F5F0]">
            {competition.targetKm} km
          </span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5 gap-4">
        <div>
          <Link
            to={`/competitions/${competition.id}`}
            className="inline-flex items-start justify-between gap-2 w-full group/title"
          >
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#F4F5F0] group-hover/title:text-[#C8FF00] transition-colors">
              {competition.title}
            </h3>
            <ArrowUpRight className="w-5 h-5 text-[#6E7469] group-hover/title:text-[#C8FF00] shrink-0 mt-1 transition-colors" />
          </Link>
          <p className="mt-1.5 text-sm text-[#A3A89E] leading-relaxed line-clamp-2">
            {competition.subtitle}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-[#A3A89E] pt-3 border-t border-[#2A2F25]/80">
          <span className="tabular-nums">{formatDateRange(competition.startDate, competition.endDate)}</span>
          <span className="font-mono tabular-nums text-[#F4F5F0]">
            {competition.participantCount.toLocaleString()} runners
          </span>
        </div>

        {isJoined && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A3A89E]">Your logged progress</span>
              <span className="font-mono tabular-nums text-[#C8FF00]">
                {userProgressKm.toFixed(1)} / {competition.targetKm} km ({progressPct}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#21251E] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C8FF00] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-1 flex items-center gap-3">
          {competition.status === 'active' || isJoined ? (
            <button
              type="button"
              onClick={() => onToggleJoin(competition.id)}
              className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                isJoined
                  ? 'bg-[#252E1A] text-[#C8FF00] border border-[#5B7034] hover:bg-[#2F3B21]'
                  : 'bg-[#C8FF00] text-[#0B0C0A] hover:bg-[#D6FF3D]'
              }`}
            >
              {isJoined ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Joined</span>
                </>
              ) : (
                <span>Join Free</span>
              )}
            </button>
          ) : (
            <span className="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium bg-[#191C17] text-[#6E7469] border border-[#2A2F25] whitespace-nowrap flex items-center justify-center">
              {competition.status === 'upcoming' ? 'Opens Soon' : 'Closed'}
            </span>
          )}
          <Link
            to={`/competitions/${competition.id}`}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#F4F5F0] bg-[#191C17] border border-[#2A2F25] hover:border-[#5B7034] transition-colors whitespace-nowrap flex items-center justify-center"
          >
            Rules &amp; Standings
          </Link>
        </div>
      </div>
    </article>
  );
};
