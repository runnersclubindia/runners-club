import { BadgeDefinition } from '../types';

export const BRAND_IMAGES = {
  hero: '/src/assets/images/hero_night_runner_1795615663301.jpg',
  weeklySprint: '/src/assets/images/comp_weekly_sprint_1795615665692.jpg',
  monthlyEndurance: '/src/assets/images/comp_monthly_endurance_1795615666866.jpg',
  urbanTempo: '/src/assets/images/comp_urban_tempo_1795615667084.jpg',
  trailVertical: '/src/assets/images/comp_trail_vertical_1795615668394.jpg',
} as const;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'bdg_first_50k',
    title: '50K Base Builder',
    category: 'Distance',
    description: 'Accumulate at least 50 kilometers across logged runs.',
    requirementLabel: '50 km total distance',
    iconKey: 'compass',
    evaluate: (activities) => {
      const total = activities.reduce((sum, a) => sum + a.distanceKm, 0);
      return {
        unlocked: total >= 50,
        progress: Math.min(100, Math.round((total / 50) * 100)),
        currentLabel: `${total.toFixed(1)} / 50 km`,
      };
    },
  },
  {
    id: 'bdg_century_100k',
    title: 'Century Club 100K',
    category: 'Distance',
    description: 'Reach 100 cumulative kilometers in your running log.',
    requirementLabel: '100 km total distance',
    iconKey: 'trophy',
    evaluate: (activities) => {
      const total = activities.reduce((sum, a) => sum + a.distanceKm, 0);
      return {
        unlocked: total >= 100,
        progress: Math.min(100, Math.round((total / 100) * 100)),
        currentLabel: `${total.toFixed(1)} / 100 km`,
      };
    },
  },
  {
    id: 'bdg_fast_tempo',
    title: 'Sub-4:30 Tempo',
    category: 'Speed',
    description: 'Complete any run of 5 km or longer at faster than 4:30/km pace.',
    requirementLabel: '5K+ faster than 4:30/km',
    iconKey: 'zap',
    evaluate: (activities) => {
      const qualifying = activities.filter(
        (a) => a.distanceKm >= 5 && a.durationSeconds / a.distanceKm <= 270
      );
      const bestPace = activities
        .filter((a) => a.distanceKm >= 5)
        .reduce((min, a) => Math.min(min, a.durationSeconds / a.distanceKm), Infinity);
      return {
        unlocked: qualifying.length > 0,
        progress:
          qualifying.length > 0
            ? 100
            : bestPace < Infinity
            ? Math.min(95, Math.round((270 / bestPace) * 100))
            : 0,
        currentLabel:
          qualifying.length > 0
            ? `${qualifying.length} qualifying run${qualifying.length > 1 ? 's' : ''}`
            : 'Log a 5K under 4:30/km',
      };
    },
  },
  {
    id: 'bdg_long_haul',
    title: 'Long Haul 15K+',
    category: 'Distance',
    description: 'Log a single continuous run of 15 kilometers or further.',
    requirementLabel: 'Single run >= 15 km',
    iconKey: 'timer',
    evaluate: (activities) => {
      const maxDist = activities.reduce((max, a) => Math.max(max, a.distanceKm), 0);
      return {
        unlocked: maxDist >= 15,
        progress: Math.min(100, Math.round((maxDist / 15) * 100)),
        currentLabel: `Best: ${maxDist.toFixed(1)} / 15 km`,
      };
    },
  },
  {
    id: 'bdg_elevation_500',
    title: 'Ridge Climber',
    category: 'Elevation',
    description: 'Accumulate 500 meters or more of total elevation gain.',
    requirementLabel: '500m total climb',
    iconKey: 'mountain',
    evaluate: (activities) => {
      const elev = activities.reduce((sum, a) => sum + a.elevationGainM, 0);
      return {
        unlocked: elev >= 500,
        progress: Math.min(100, Math.round((elev / 500) * 100)),
        currentLabel: `${elev} / 500 m`,
      };
    },
  },
  {
    id: 'bdg_consistency_5',
    title: 'Relentless Rhythm',
    category: 'Consistency',
    description: 'Log at least 5 separate running sessions.',
    requirementLabel: '5 logged runs',
    iconKey: 'flame',
    evaluate: (activities) => {
      const count = activities.length;
      return {
        unlocked: count >= 5,
        progress: Math.min(100, Math.round((count / 5) * 100)),
        currentLabel: `${count} / 5 runs`,
      };
    },
  },
  {
    id: 'bdg_competitor',
    title: 'Active Competitor',
    category: 'Club',
    description: 'Enroll in at least 3 active or upcoming club competitions.',
    requirementLabel: 'Join 3 competitions',
    iconKey: 'award',
    evaluate: (_activities, joinedIds) => {
      const count = joinedIds.length;
      return {
        unlocked: count >= 3,
        progress: Math.min(100, Math.round((count / 3) * 100)),
        currentLabel: `${count} / 3 joined`,
      };
    },
  },
  {
    id: 'bdg_track_craft',
    title: 'Track Craft',
    category: 'Speed',
    description: 'Submit at least one dedicated Track workout session.',
    requirementLabel: '1 Track session',
    iconKey: 'shield',
    evaluate: (activities) => {
      const hasTrack = activities.some((a) => a.terrain === 'Track');
      return {
        unlocked: hasTrack,
        progress: hasTrack ? 100 : 0,
        currentLabel: hasTrack ? 'Completed' : '0 / 1 track session',
      };
    },
  },
];
