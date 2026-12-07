import { requireSupabase } from '../lib/supabase';
import {
  ActivityReviewStatus,
  Competition,
  CompetitionCadence,
  CompetitionCategory,
  CompetitionStatus,
  ContactSubmission,
  RunActivity,
  RunTerrain,
  RunnerDivision,
  UserProfile,
} from '../types';
import { BRAND_IMAGES } from '../data/badges';
import { getInitials } from '../utils/formatters';

interface DbProfileRow {
  id: string;
  full_name: string;
  handle: string;
  role: 'runner' | 'admin';
  city: string;
  country: string;
  division: RunnerDivision;
  bio: string;
  preferred_terrain: RunTerrain;
  weekly_goal_km: number;
  monthly_goal_km: number;
  joined_date: string;
  initials: string;
  accent_hue: string;
  pb_five_k: string;
  pb_ten_k: string;
  pb_half_marathon: string;
  pb_longest_run_km: number;
}

interface DbPublicProfileRow {
  id: string;
  full_name: string;
  handle: string;
  city: string;
  division: RunnerDivision;
  initials: string;
  accent_hue: string;
}

interface DbCompetitionRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  cadence: CompetitionCadence;
  status: CompetitionStatus;
  category: CompetitionCategory;
  target_km: number;
  target_elevation_m: number | null;
  start_date: string;
  end_date: string;
  image_url: string;
  image_alt: string;
  reward_summary: string;
  badge_title: string;
  description: string;
  rules: string[] | null;
  milestones: { label: string; targetKm: number; perk: string }[] | null;
}

interface DbParticipantRow {
  competition_id: string;
  user_id: string;
}

interface DbParticipantCountRow {
  competition_id: string;
  participant_count: number;
}

interface DbActivityRow {
  id: string;
  user_id: string;
  competition_id: string | null;
  title: string;
  date: string;
  distance_km: number;
  duration_seconds: number;
  elevation_gain_m: number;
  terrain: RunTerrain;
  notes: string | null;
  attachment_name: string | null;
  review_status: ActivityReviewStatus;
  created_at: string;
}

interface DbContactRow {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  created_at: string;
}

function mapFullProfile(row: DbProfileRow, authEmail?: string): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    handle: row.handle,
    email: authEmail ?? '',
    role: row.role,
    city: row.city,
    country: row.country,
    division: row.division,
    bio: row.bio,
    preferredTerrain: row.preferred_terrain,
    weeklyGoalKm: Number(row.weekly_goal_km),
    monthlyGoalKm: Number(row.monthly_goal_km),
    joinedDate: row.joined_date,
    initials: row.initials,
    accentHue: row.accent_hue,
    personalBests: {
      fiveK: row.pb_five_k,
      tenK: row.pb_ten_k,
      halfMarathon: row.pb_half_marathon,
      longestRunKm: Number(row.pb_longest_run_km ?? 0),
    },
  };
}

function mapPublicProfile(row: DbPublicProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    handle: row.handle,
    email: '',
    role: 'runner',
    city: row.city,
    country: '',
    division: row.division,
    bio: '',
    preferredTerrain: 'Road',
    weeklyGoalKm: 0,
    monthlyGoalKm: 0,
    joinedDate: '',
    initials: row.initials,
    accentHue: row.accent_hue,
    personalBests: {
      fiveK: '--:--',
      tenK: '--:--',
      halfMarathon: '--:--',
      longestRunKm: 0,
    },
  };
}

function mapCompetition(
  row: DbCompetitionRow,
  participantCount: number
): Competition {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    cadence: row.cadence,
    status: row.status,
    category: row.category,
    targetKm: Number(row.target_km),
    targetElevationM: row.target_elevation_m ?? undefined,
    startDate: row.start_date,
    endDate: row.end_date,
    participantCount,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    rewardSummary: row.reward_summary,
    badgeTitle: row.badge_title,
    description: row.description,
    rules: Array.isArray(row.rules) ? row.rules : [],
    milestones: Array.isArray(row.milestones) ? row.milestones : [],
  };
}

function mapActivity(
  row: DbActivityRow,
  profilesById: Map<string, UserProfile>
): RunActivity {
  const runner = profilesById.get(row.user_id);
  return {
    id: row.id,
    userId: row.user_id,
    runnerName: runner?.fullName ?? 'Club Runner',
    runnerCity: runner?.city ?? '',
    runnerDivision: runner?.division ?? 'Open',
    competitionId: row.competition_id ?? undefined,
    title: row.title,
    date: row.date,
    distanceKm: Number(row.distance_km),
    durationSeconds: Number(row.duration_seconds),
    elevationGainM: Number(row.elevation_gain_m ?? 0),
    terrain: row.terrain,
    notes: row.notes ?? undefined,
    attachmentName: row.attachment_name ?? undefined,
    reviewStatus: row.review_status,
    createdAt: row.created_at,
  };
}

export interface LoadedClubData {
  users: UserProfile[];
  competitions: Competition[];
  joinedCompetitionIdsByUser: Record<string, string[]>;
  activities: RunActivity[];
  contactMessages: ContactSubmission[];
}

export const dataService = {
  async fetchClubData(
    authUserId: string | null,
    authEmail?: string
  ): Promise<LoadedClubData> {
    const supabase = requireSupabase();

    // Query privacy-safe public views for leaderboard profiles & aggregate counts,
    // plus private profile/enrollment rows allowed by RLS for the signed-in user (or admin).
    const [
      publicProfilesRes,
      privateProfilesRes,
      competitionsRes,
      participantCountsRes,
      myEnrollmentsRes,
      activitiesRes,
    ] = await Promise.all([
      supabase.from('public_profiles').select('*'),
      authUserId
        ? supabase.from('profiles').select('*').order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as DbProfileRow[], error: null }),
      supabase
        .from('competitions')
        .select('*')
        .order('start_date', { ascending: false }),
      supabase.from('competition_participant_counts').select('*'),
      authUserId
        ? supabase
            .from('competition_participants')
            .select('competition_id, user_id')
        : Promise.resolve({ data: [] as DbParticipantRow[], error: null }),
      supabase
        .from('activities')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false }),
    ]);

    if (publicProfilesRes.error) throw publicProfilesRes.error;
    if (privateProfilesRes.error) throw privateProfilesRes.error;
    if (competitionsRes.error) throw competitionsRes.error;
    if (participantCountsRes.error) throw participantCountsRes.error;
    if (myEnrollmentsRes.error) throw myEnrollmentsRes.error;
    if (activitiesRes.error) throw activitiesRes.error;

    // Merge public_profiles with any private profiles returned by RLS (own profile or all if admin)
    const profilesById = new Map<string, UserProfile>();

    for (const row of (publicProfilesRes.data ?? []) as DbPublicProfileRow[]) {
      profilesById.set(row.id, mapPublicProfile(row));
    }

    for (const row of (privateProfilesRes.data ?? []) as DbProfileRow[]) {
      profilesById.set(
        row.id,
        mapFullProfile(row, row.id === authUserId ? authEmail : undefined)
      );
    }

    const users = Array.from(profilesById.values());

    const countByComp = new Map<string, number>();
    for (const row of (participantCountsRes.data ?? []) as DbParticipantCountRow[]) {
      countByComp.set(row.competition_id, Number(row.participant_count ?? 0));
    }

    const joinedCompetitionIdsByUser: Record<string, string[]> = {};
    for (const row of (myEnrollmentsRes.data ?? []) as DbParticipantRow[]) {
      if (!joinedCompetitionIdsByUser[row.user_id]) {
        joinedCompetitionIdsByUser[row.user_id] = [];
      }
      joinedCompetitionIdsByUser[row.user_id].push(row.competition_id);
    }

    const competitions = (
      (competitionsRes.data ?? []) as DbCompetitionRow[]
    ).map((row) => mapCompetition(row, countByComp.get(row.id) ?? 0));

    const activities = ((activitiesRes.data ?? []) as DbActivityRow[]).map(
      (row) => mapActivity(row, profilesById)
    );

    // Only admins have RLS SELECT permission on contact_messages
    let contactMessages: ContactSubmission[] = [];
    const activeProfile = authUserId ? profilesById.get(authUserId) : undefined;
    if (activeProfile?.role === 'admin') {
      const msgRes = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (!msgRes.error && msgRes.data) {
        contactMessages = (msgRes.data as DbContactRow[]).map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          topic: m.topic,
          message: m.message,
          createdAt: m.created_at,
        }));
      }
    }

    return {
      users,
      competitions,
      joinedCompetitionIdsByUser,
      activities,
      contactMessages,
    };
  },

  async joinCompetition(competitionId: string, userId: string): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('competition_participants')
      .insert({ competition_id: competitionId, user_id: userId });
    if (error) throw error;
  },

  async leaveCompetition(competitionId: string, userId: string): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('competition_participants')
      .delete()
      .eq('competition_id', competitionId)
      .eq('user_id', userId);
    if (error) throw error;
  },

  async createActivity(input: {
    userId: string;
    title: string;
    date: string;
    distanceKm: number;
    durationSeconds: number;
    elevationGainM: number;
    terrain: RunTerrain;
    competitionId?: string;
    notes?: string;
    attachmentName?: string;
  }): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase.from('activities').insert({
      user_id: input.userId,
      competition_id: input.competitionId || null,
      title: input.title.trim(),
      date: input.date,
      distance_km: Number(input.distanceKm.toFixed(2)),
      duration_seconds: Math.round(input.durationSeconds),
      elevation_gain_m: Math.max(0, Math.round(input.elevationGainM)),
      terrain: input.terrain,
      notes: input.notes?.trim() || null,
      attachment_name: input.attachmentName || null,
      review_status: 'pending',
    });
    if (error) throw error;
  },

  async deleteActivity(activityId: string): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', activityId);
    if (error) throw error;
  },

  async updateProfile(
    userId: string,
    updates: Partial<
      Pick<
        UserProfile,
        | 'fullName'
        | 'city'
        | 'bio'
        | 'weeklyGoalKm'
        | 'monthlyGoalKm'
        | 'preferredTerrain'
        | 'division'
      >
    >
  ): Promise<void> {
    const supabase = requireSupabase();
    const payload: Record<string, unknown> = {};

    if (updates.fullName !== undefined) {
      payload.full_name = updates.fullName.trim();
      payload.initials = getInitials(updates.fullName);
    }
    if (updates.city !== undefined) payload.city = updates.city.trim();
    if (updates.bio !== undefined) payload.bio = updates.bio.trim();
    if (updates.weeklyGoalKm !== undefined)
      payload.weekly_goal_km = updates.weeklyGoalKm;
    if (updates.monthlyGoalKm !== undefined)
      payload.monthly_goal_km = updates.monthlyGoalKm;
    if (updates.preferredTerrain !== undefined)
      payload.preferred_terrain = updates.preferredTerrain;
    if (updates.division !== undefined) payload.division = updates.division;

    const { error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId);
    if (error) throw error;
  },

  async createCompetition(
    createdBy: string,
    input: {
      title: string;
      subtitle: string;
      cadence: CompetitionCadence;
      category: CompetitionCategory;
      targetKm: number;
      startDate: string;
      endDate: string;
      rewardSummary: string;
      badgeTitle: string;
      description: string;
    }
  ): Promise<void> {
    const supabase = requireSupabase();
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug || 'competition'}-${Date.now().toString(36)}`;

    const imageMap = {
      distance:
        input.cadence === 'weekly'
          ? BRAND_IMAGES.weeklySprint
          : BRAND_IMAGES.monthlyEndurance,
      elevation: BRAND_IMAGES.trailVertical,
      streak: BRAND_IMAGES.urbanTempo,
    };

    const target = Number(input.targetKm);
    const { error } = await supabase.from('competitions').insert({
      slug,
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      cadence: input.cadence,
      status: 'active',
      category: input.category,
      target_km: target,
      start_date: input.startDate,
      end_date: input.endDate,
      image_url: imageMap[input.category],
      image_alt: `${input.title.trim()} running competition visual`,
      reward_summary: input.rewardSummary.trim() || 'Club Finisher Digital Crest',
      badge_title: input.badgeTitle.trim() || `${target}K Finisher`,
      description: input.description.trim(),
      rules: [
        `Target ${target} km between ${input.startDate} and ${input.endDate}.`,
        'Road, track, trail, and treadmill activities are accepted.',
        'Free open participation — no entry fee required.',
      ],
      milestones: [
        {
          label: 'Milestone 1',
          targetKm: Math.round(target * 0.35),
          perk: 'Active Contender',
        },
        {
          label: 'Milestone 2',
          targetKm: Math.round(target * 0.7),
          perk: 'Closing Kick',
        },
        {
          label: 'Finisher',
          targetKm: target,
          perk: input.badgeTitle.trim() || 'Finisher Crest',
        },
      ],
      created_by: createdBy,
    });
    if (error) throw error;
  },

  async updateCompetitionStatus(
    competitionId: string,
    status: CompetitionStatus
  ): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('competitions')
      .update({ status })
      .eq('id', competitionId);
    if (error) throw error;
  },

  async reviewActivity(
    activityId: string,
    reviewStatus: ActivityReviewStatus
  ): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from('activities')
      .update({ review_status: reviewStatus })
      .eq('id', activityId);
    if (error) throw error;
  },

  async submitContactMessage(data: {
    userId: string | null;
    name: string;
    email: string;
    topic: string;
    message: string;
  }): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase.from('contact_messages').insert({
      user_id: data.userId,
      name: data.name.trim(),
      email: data.email.trim(),
      topic: data.topic,
      message: data.message.trim(),
    });
    if (error) throw error;
  },
};
