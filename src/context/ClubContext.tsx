import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityReviewStatus,
  ClubPersistedState,
  Competition,
  CompetitionStatus,
  LeaderboardEntry,
  RunActivity,
  RunTerrain,
  RunnerDivision,
  UserProfile,
} from '../types';
import { dataService } from '../services/dataService';
import { BRAND_IMAGES } from '../data/demoData';
import { getInitials } from '../utils/formatters';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'lime' | 'neutral' | 'warning';
}

interface RegisterDemoInput {
  fullName: string;
  email: string;
  city: string;
  division: RunnerDivision;
  preferredTerrain: RunTerrain;
}

interface LogActivityInput {
  title: string;
  date: string;
  distanceKm: number;
  durationSeconds: number;
  elevationGainM: number;
  terrain: RunTerrain;
  competitionId?: string;
  notes?: string;
  attachmentName?: string;
}

interface CreateCompetitionInput {
  title: string;
  subtitle: string;
  cadence: 'weekly' | 'monthly';
  category: 'distance' | 'elevation' | 'streak';
  targetKm: number;
  startDate: string;
  endDate: string;
  rewardSummary: string;
  badgeTitle: string;
  description: string;
}

interface ClubContextValue {
  state: ClubPersistedState;
  currentUser: UserProfile | null;
  joinedCompetitionIds: string[];
  currentUserActivities: RunActivity[];
  toast: ToastNotice | null;
  dismissToast: () => void;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  signInDemoUser: (userId: string) => void;
  signInDemoEmail: (email: string) => { ok: boolean; error?: string };
  registerDemoUser: (input: RegisterDemoInput) => void;
  signOutDemo: () => void;
  toggleJoinCompetition: (competitionId: string) => void;
  logActivity: (input: LogActivityInput) => RunActivity | null;
  deleteActivity: (activityId: string) => void;
  updateProfile: (updates: Partial<Pick<UserProfile, 'fullName' | 'city' | 'bio' | 'weeklyGoalKm' | 'monthlyGoalKm' | 'preferredTerrain' | 'division'>>) => void;
  createCompetition: (input: CreateCompetitionInput) => Competition;
  updateCompetitionStatus: (competitionId: string, status: CompetitionStatus) => void;
  reviewActivity: (activityId: string, status: ActivityReviewStatus) => void;
  submitContactForm: (data: { name: string; email: string; topic: string; message: string }) => void;
  resetAllDemoData: () => void;
  computeLeaderboard: (options?: {
    competitionId?: string;
    timeframe?: 'week' | 'month' | 'all';
    division?: 'All' | RunnerDivision;
    search?: string;
  }) => LeaderboardEntry[];
}

const ClubContext = createContext<ClubContextValue | undefined>(undefined);

export const ClubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ClubPersistedState>(() => dataService.loadState());
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    dataService.saveState(state);
  }, [state]);

  const showToast = (message: string, tone: ToastNotice['tone'] = 'lime') => {
    const id = `toast_${Date.now()}`;
    setToast({ id, message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const joinedCompetitionIds = useMemo(() => {
    if (!currentUser) return [];
    return state.joinedCompetitionIdsByUser[currentUser.id] ?? [];
  }, [currentUser, state.joinedCompetitionIdsByUser]);

  const currentUserActivities = useMemo(() => {
    if (!currentUser) return [];
    return state.activities
      .filter((a) => a.userId === currentUser.id)
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [currentUser, state.activities]);

  const signInDemoUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUserId: target.id }));
    showToast(`Signed in as ${target.fullName} (Demo Mode)`);
  };

  const signInDemoEmail = (email: string) => {
    const cleaned = email.trim().toLowerCase();
    const existing = state.users.find((u) => u.email.toLowerCase() === cleaned);
    if (existing) {
      setState((prev) => ({ ...prev, currentUserId: existing.id }));
      showToast(`Welcome back, ${existing.fullName} (Demo Mode)`);
      return { ok: true };
    }
    // In demo mode, allow any valid email to sign into the default demo runner account
    const fallback = state.users[0];
    setState((prev) => ({ ...prev, currentUserId: fallback.id }));
    showToast(`Signed in to Demo Runner profile (${fallback.fullName})`);
    return { ok: true };
  };

  const registerDemoUser = (input: RegisterDemoInput) => {
    const id = `usr_${Date.now()}`;
    const handleSlug = input.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
    const newUser: UserProfile = {
      id,
      fullName: input.fullName.trim(),
      handle: `@${handleSlug || 'runner'}`,
      email: input.email.trim().toLowerCase(),
      role: 'runner',
      city: input.city.trim() || 'Austin',
      country: 'Demo Region',
      division: input.division,
      bio: 'New RUNNER\'S CLUB member building weekly volume and race sharpness.',
      preferredTerrain: input.preferredTerrain,
      weeklyGoalKm: 30,
      monthlyGoalKm: 120,
      joinedDate: '2026-11-25',
      initials: getInitials(input.fullName),
      accentHue: '#C8FF00',
      personalBests: {
        fiveK: '--:--',
        tenK: '--:--',
        halfMarathon: '--:--',
        longestRunKm: 0,
      },
    };
    setState((prev) => ({
      ...prev,
      currentUserId: newUser.id,
      users: [newUser, ...prev.users],
      joinedCompetitionIdsByUser: {
        ...prev.joinedCompetitionIdsByUser,
        [newUser.id]: ['comp_wk_30k_sprint', 'comp_nov_100k'],
      },
    }));
    showToast(`Demo profile created for ${newUser.fullName}`);
  };

  const signOutDemo = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out of Demo Session', 'neutral');
  };

  const toggleJoinCompetition = (competitionId: string) => {
    if (!currentUser) {
      showToast('Select or create a Demo Runner account first.', 'warning');
      return;
    }
    setState((prev) => {
      const currentList = prev.joinedCompetitionIdsByUser[currentUser.id] ?? [];
      const alreadyJoined = currentList.includes(competitionId);
      const updatedList = alreadyJoined
        ? currentList.filter((id) => id !== competitionId)
        : [...currentList, competitionId];

      const updatedCompetitions = prev.competitions.map((comp) => {
        if (comp.id !== competitionId) return comp;
        return {
          ...comp,
          participantCount: Math.max(0, comp.participantCount + (alreadyJoined ? -1 : 1)),
        };
      });

      return {
        ...prev,
        competitions: updatedCompetitions,
        joinedCompetitionIdsByUser: {
          ...prev.joinedCompetitionIdsByUser,
          [currentUser.id]: updatedList,
        },
      };
    });

    const isJoining = !joinedCompetitionIds.includes(competitionId);
    const comp = state.competitions.find((c) => c.id === competitionId);
    showToast(
      isJoining
        ? `Joined ${comp?.title ?? 'competition'} (Demo)`
        : `Left ${comp?.title ?? 'competition'}`,
      isJoining ? 'lime' : 'neutral'
    );
  };

  const logActivity = (input: LogActivityInput): RunActivity | null => {
    if (!currentUser) {
      showToast('Sign in to a Demo Runner profile to log runs.', 'warning');
      return null;
    }

    const newActivity: RunActivity = {
      id: `act_${Date.now()}`,
      userId: currentUser.id,
      runnerName: currentUser.fullName,
      runnerCity: currentUser.city,
      runnerDivision: currentUser.division,
      competitionId: input.competitionId || undefined,
      title: input.title.trim(),
      date: input.date,
      distanceKm: Number(input.distanceKm.toFixed(2)),
      durationSeconds: Math.round(input.durationSeconds),
      elevationGainM: Math.max(0, Math.round(input.elevationGainM)),
      terrain: input.terrain,
      notes: input.notes?.trim() || undefined,
      attachmentName: input.attachmentName || undefined,
      reviewStatus: 'pending',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const updatedUsers = prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        return {
          ...u,
          personalBests: {
            ...u.personalBests,
            longestRunKm: Math.max(u.personalBests.longestRunKm, newActivity.distanceKm),
          },
        };
      });

      return {
        ...prev,
        users: updatedUsers,
        activities: [newActivity, ...prev.activities],
      };
    });

    showToast(`Logged ${newActivity.distanceKm} km — Dashboard & Leaderboard updated`);
    return newActivity;
  };

  const deleteActivity = (activityId: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
    }));
    showToast('Activity removed from demo log', 'neutral');
  };

  const updateProfile = (
    updates: Partial<
      Pick<
        UserProfile,
        'fullName' | 'city' | 'bio' | 'weeklyGoalKm' | 'monthlyGoalKm' | 'preferredTerrain' | 'division'
      >
    >
  ) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              ...updates,
              initials: updates.fullName ? getInitials(updates.fullName) : u.initials,
            }
          : u
      ),
      activities: prev.activities.map((a) =>
        a.userId === currentUser.id
          ? {
              ...a,
              runnerName: updates.fullName ?? a.runnerName,
              runnerCity: updates.city ?? a.runnerCity,
              runnerDivision: updates.division ?? a.runnerDivision,
            }
          : a
      ),
    }));
    showToast('Runner profile updated');
  };

  const createCompetition = (input: CreateCompetitionInput): Competition => {
    const slug = input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const imageMap = {
      distance: input.cadence === 'weekly' ? BRAND_IMAGES.weeklySprint : BRAND_IMAGES.monthlyEndurance,
      elevation: BRAND_IMAGES.trailVertical,
      streak: BRAND_IMAGES.urbanTempo,
    };

    const newComp: Competition = {
      id: `comp_${Date.now()}`,
      slug,
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      cadence: input.cadence,
      status: 'active',
      category: input.category,
      targetKm: Number(input.targetKm),
      startDate: input.startDate,
      endDate: input.endDate,
      participantCount: 1,
      imageUrl: imageMap[input.category],
      imageAlt: `${input.title} running competition visual`,
      rewardSummary: input.rewardSummary.trim() || 'Club Finisher Digital Crest',
      badgeTitle: input.badgeTitle.trim() || `${input.targetKm}K Finisher`,
      description: input.description.trim(),
      rules: [
        `Target ${input.targetKm} km between ${input.startDate} and ${input.endDate}.`,
        'Road, track, trail, and treadmill activities are accepted.',
        'Demo Mode Notice: Submissions are self-reported locally without automated fraud checks.',
      ],
      milestones: [
        { label: 'Milestone 1', targetKm: Math.round(input.targetKm * 0.35), perk: 'Active Contender' },
        { label: 'Milestone 2', targetKm: Math.round(input.targetKm * 0.7), perk: 'Closing Kick' },
        { label: 'Finisher', targetKm: Number(input.targetKm), perk: input.badgeTitle || 'Finisher Crest' },
      ],
    };

    setState((prev) => ({
      ...prev,
      competitions: [newComp, ...prev.competitions],
    }));
    showToast(`Created competition "${newComp.title}"`);
    return newComp;
  };

  const updateCompetitionStatus = (competitionId: string, status: CompetitionStatus) => {
    setState((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) =>
        c.id === competitionId ? { ...c, status } : c
      ),
    }));
    showToast(`Competition status changed to ${status}`, 'neutral');
  };

  const reviewActivity = (activityId: string, status: ActivityReviewStatus) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId ? { ...a, reviewStatus: status } : a
      ),
    }));
    showToast(`Submission marked as ${status}`, status === 'flagged' ? 'warning' : 'lime');
  };

  const submitContactForm = (data: { name: string; email: string; topic: string; message: string }) => {
    setState((prev) => ({
      ...prev,
      contactMessages: [
        {
          id: `msg_${Date.now()}`,
          ...data,
          createdAt: new Date().toISOString(),
        },
        ...prev.contactMessages,
      ],
    }));
    showToast('Message recorded in Demo Mode');
  };

  const resetAllDemoData = () => {
    const fresh = dataService.resetDemoState();
    setState(fresh);
    showToast('Demo dataset restored to defaults', 'neutral');
  };

  const computeLeaderboard = (options?: {
    competitionId?: string;
    timeframe?: 'week' | 'month' | 'all';
    division?: 'All' | RunnerDivision;
    search?: string;
  }): LeaderboardEntry[] => {
    const {
      competitionId = 'all',
      timeframe = 'month',
      division = 'All',
      search = '',
    } = options ?? {};

    const filteredActivities = state.activities.filter((act) => {
      if (act.reviewStatus === 'flagged') return false;
      if (competitionId !== 'all' && act.competitionId !== competitionId) return false;
      if (timeframe === 'week' && act.date < '2026-11-19') return false;
      if (timeframe === 'month' && !act.date.startsWith('2026-11')) return false;
      return true;
    });

    const grouped = new Map<
      string,
      { distance: number; duration: number; elevation: number; runs: number }
    >();

    for (const act of filteredActivities) {
      const prev = grouped.get(act.userId) ?? {
        distance: 0,
        duration: 0,
        elevation: 0,
        runs: 0,
      };
      grouped.set(act.userId, {
        distance: prev.distance + act.distanceKm,
        duration: prev.duration + act.durationSeconds,
        elevation: prev.elevation + act.elevationGainM,
        runs: prev.runs + 1,
      });
    }

    const searchLower = search.trim().toLowerCase();

    const entries: Omit<LeaderboardEntry, 'rank'>[] = state.users
      .filter((u) => {
        if (division !== 'All' && u.division !== division) return false;
        const stats = grouped.get(u.id);
        if (!stats || stats.distance <= 0) return false;
        if (searchLower) {
          const hay = `${u.fullName} ${u.city} ${u.handle}`.toLowerCase();
          if (!hay.includes(searchLower)) return false;
        }
        return true;
      })
      .map((u) => {
        const stats = grouped.get(u.id)!;
        return {
          userId: u.id,
          runnerName: u.fullName,
          handle: u.handle,
          city: u.city,
          division: u.division,
          initials: u.initials,
          totalDistanceKm: Number(stats.distance.toFixed(1)),
          totalDurationSeconds: stats.duration,
          avgPaceSecPerKm: stats.distance > 0 ? stats.duration / stats.distance : 0,
          totalElevationM: stats.elevation,
          runCount: stats.runs,
          isCurrentUser: currentUser?.id === u.id,
        };
      })
      .sort((a, b) => {
        if (b.totalDistanceKm !== a.totalDistanceKm) {
          return b.totalDistanceKm - a.totalDistanceKm;
        }
        return a.avgPaceSecPerKm - b.avgPaceSecPerKm;
      });

    return entries.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
  };

  return (
    <ClubContext.Provider
      value={{
        state,
        currentUser,
        joinedCompetitionIds,
        currentUserActivities,
        toast,
        dismissToast: () => setToast(null),
        showToast,
        signInDemoUser,
        signInDemoEmail,
        registerDemoUser,
        signOutDemo,
        toggleJoinCompetition,
        logActivity,
        deleteActivity,
        updateProfile,
        createCompetition,
        updateCompetitionStatus,
        reviewActivity,
        submitContactForm,
        resetAllDemoData,
        computeLeaderboard,
      }}
    >
      {children}
    </ClubContext.Provider>
  );
};

export function useClub(): ClubContextValue {
  const ctx = useContext(ClubContext);
  if (!ctx) {
    throw new Error('useClub must be used inside ClubProvider');
  }
  return ctx;
}
