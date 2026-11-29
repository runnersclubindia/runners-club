import React from 'react';
import {
  Award,
  Compass,
  Flame,
  Lock,
  Mountain,
  Shield,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { BadgeDefinition } from '../types';

interface BadgeCardProps {
  badge: BadgeDefinition;
  unlocked: boolean;
  progress: number;
  currentLabel: string;
}

const ICON_MAP = {
  flame: Flame,
  trophy: Trophy,
  mountain: Mountain,
  zap: Zap,
  compass: Compass,
  award: Award,
  timer: Timer,
  shield: Shield,
};

export const BadgeCard: React.FC<BadgeCardProps> = ({
  badge,
  unlocked,
  progress,
  currentLabel,
}) => {
  const Icon = ICON_MAP[badge.iconKey];

  return (
    <div
      className={`flex flex-col justify-between p-5 rounded-2xl border transition-colors ${
        unlocked
          ? 'bg-[#191C17] border-[#5B7034]'
          : 'bg-[#131512] border-[#2A2F25] opacity-85'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
            unlocked
              ? 'bg-[#252E1A] border-[#5B7034] text-[#C8FF00]'
              : 'bg-[#0B0C0A] border-[#2A2F25] text-[#6E7469]'
          }`}
        >
          <Icon className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <div className="text-right">
          <p className="text-xs text-[#A3A89E]">
            <span>{badge.category}</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span className={unlocked ? 'text-[#C8FF00] font-medium' : 'text-[#6E7469]'}>
              {unlocked ? 'Earned' : 'Locked'}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-display text-xl font-bold text-[#F4F5F0] flex items-center gap-2">
          <span>{badge.title}</span>
          {!unlocked && <Lock className="w-3.5 h-3.5 text-[#6E7469]" />}
        </h3>
        <p className="mt-1 text-sm text-[#A3A89E] leading-relaxed">{badge.description}</p>
      </div>

      <div className="mt-5 pt-3 border-t border-[#2A2F25]/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#A3A89E]">{badge.requirementLabel}</span>
          <span className={`font-mono tabular-nums ${unlocked ? 'text-[#C8FF00]' : 'text-[#F4F5F0]'}`}>
            {currentLabel}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#0B0C0A] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              unlocked ? 'bg-[#C8FF00]' : 'bg-[#5B7034]'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
