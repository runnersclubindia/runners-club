import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClub } from '../context/ClubContext';
import { BADGE_DEFINITIONS } from '../data/demoData';
import { BadgeCard } from '../components/BadgeCard';

const CATEGORIES = ['All', 'Distance', 'Speed', 'Consistency', 'Elevation', 'Club'] as const;

export const BadgesPage: React.FC = () => {
  const { currentUser, currentUserActivities, joinedCompetitionIds } = useClub();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const evaluated = useMemo(
    () =>
      BADGE_DEFINITIONS.map((badge) => ({
        badge,
        result: badge.evaluate(currentUserActivities, joinedCompetitionIds),
      })),
    [currentUserActivities, joinedCompetitionIds]
  );

  const unlockedCount = evaluated.filter((item) => item.result.unlocked).length;
  const filtered =
    category === 'All'
      ? evaluated
      : evaluated.filter((item) => item.badge.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2A2F25]">
        <div>
          <p className="text-xs font-medium text-[#C8FF00] mb-2">
            Milestone Crests · Reactive Progress
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
            BADGES & ACHIEVEMENTS
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#A3A89E] max-w-2xl">
            Every logged kilometer, tempo split, elevation climb, and competition entry automatically advances your club achievements.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#131512] border border-[#2A2F25] min-w-[220px]">
          <div className="flex items-center justify-between text-xs text-[#A3A89E]">
            <span>{currentUser ? currentUser.fullName : 'Guest Preview'}</span>
            <span className="font-mono font-semibold tabular-nums text-[#C8FF00]">
              {unlockedCount} / {BADGE_DEFINITIONS.length}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-[#0B0C0A] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C8FF00] transition-all duration-300"
              style={{ width: `${Math.round((unlockedCount / BADGE_DEFINITIONS.length) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#C8FF00] text-[#0B0C0A]'
                : 'bg-[#131512] border border-[#2A2F25] text-[#A3A89E] hover:text-[#F4F5F0]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map(({ badge, result }) => (
          <BadgeCard
            key={badge.id}
            badge={badge}
            unlocked={result.unlocked}
            progress={result.progress}
            currentLabel={result.currentLabel}
          />
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-[#131512] border border-[#2A2F25] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            Close to your next crest?
          </h2>
          <p className="text-sm text-[#A3A89E] mt-1">
            Log a qualifying run now and watch locked achievements unlock live.
          </p>
        </div>
        <Link
          to="/log-run"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] transition-colors inline-flex items-center justify-center whitespace-nowrap"
        >
          Log a Qualifying Run
        </Link>
      </div>
    </div>
  );
};
