export type UserRole = 'runner' | 'admin';

export type CompetitionCadence = 'weekly' | 'monthly';
export type CompetitionStatus = 'active' | 'upcoming' | 'completed';
export type CompetitionCategory = 'distance' | 'elevation' | 'streak';
export type RunTerrain = 'Road' | 'Trail' | 'Track' | 'Treadmill';
export type ActivityReviewStatus = 'approved' | 'pending' | 'flagged';
export type RunnerDivision = 'Open' | 'Masters 40+';

/**
 * Mirrors future Supabase `profiles` table
 */
export interface UserProfile {
  id: string;
  fullName: string;
  handle: string;
  email: string;
  role: UserRole;
  city: string;
  country: string;
  division: RunnerDivision;
  bio: string;
  preferredTerrain: RunTerrain;
  weeklyGoalKm: number;
  monthlyGoalKm: number;
  joinedDate: string;
  initials: string;
  accentHue: string;
  personalBests: {
    fiveK: string;
    tenK: string;
    halfMarathon: string;
    longestRunKm: number;
  };
}

/**
 * Mirrors future Supabase `competitions` table
 */
export interface Competition {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  cadence: CompetitionCadence;
  status: CompetitionStatus;
  category: CompetitionCategory;
  targetKm: number;
  targetElevationM?: number;
  startDate: string;
  endDate: string;
  participantCount: number;
  imageUrl: string;
  imageAlt: string;
  rewardSummary: string;
  badgeTitle: string;
  description: string;
  rules: string[];
  milestones: {
    label: string;
    targetKm: number;
    perk: string;
  }[];
}

/**
 * Mirrors future Supabase `activities` table
 */
export interface RunActivity {
  id: string;
  userId: string;
  runnerName: string;
  runnerCity: string;
  runnerDivision: RunnerDivision;
  competitionId?: string;
  title: string;
  date: string; // YYYY-MM-DD
  distanceKm: number;
  durationSeconds: number;
  elevationGainM: number;
  terrain: RunTerrain;
  notes?: string;
  attachmentName?: string;
  reviewStatus: ActivityReviewStatus;
  createdAt: string;
}

/**
 * Mirrors future Supabase `badges` table
 */
export interface BadgeDefinition {
  id: string;
  title: string;
  category: 'Distance' | 'Speed' | 'Consistency' | 'Elevation' | 'Club';
  description: string;
  requirementLabel: string;
  iconKey: 'flame' | 'trophy' | 'mountain' | 'zap' | 'compass' | 'award' | 'timer' | 'shield';
  evaluate: (activities: RunActivity[], joinedCompetitionIds: string[]) => {
    unlocked: boolean;
    progress: number; // 0 to 100
    currentLabel: string;
  };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  runnerName: string;
  handle: string;
  city: string;
  division: RunnerDivision;
  initials: string;
  totalDistanceKm: number;
  totalDurationSeconds: number;
  avgPaceSecPerKm: number;
  totalElevationM: number;
  runCount: number;
  isCurrentUser: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface ClubPersistedState {
  currentUserId: string | null;
  users: UserProfile[];
  competitions: Competition[];
  joinedCompetitionIdsByUser: Record<string, string[]>;
  activities: RunActivity[];
  contactMessages: ContactSubmission[];
}
