import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Session } from '@supabase/supabase-js';
import {
  ActivityReviewStatus,
  ClubPersistedState,
  CompetitionStatus,
  LeaderboardEntry,
  RunActivity,
  RunTerrain,
  RunnerDivision,
  UserProfile,
} from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { dataService } from '../services/dataService';
import { getCurrentMonthPrefix, getDaysAgoISO } from '../utils/formatters';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'lime' | 'neutral' | 'warning';
}

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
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

interface AuthResult {
  ok: boolean;
  error?: string;
  requiresEmailConfirmation?: boolean;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface ClubContextValue {
  state: ClubPersistedState;
  session: Session | null;
  currentUser: UserProfile | null;
  joinedCompetitionIds: string[];
  currentUserActivities: RunActivity[];
  loading: boolean;
  authLoading: boolean;
  configError: boolean;
  loadError: string | null;
  toast: ToastNotice | null;
  dismissToast: () => void;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  refreshData: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (input: SignUpInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  toggleJoinCompetition: (competitionId: string) => Promise<ActionResult>;
  logActivity: (input: LogActivityInput) => Promise<ActionResult>;
  deleteActivity: (activityId: string) => Promise<ActionResult>;
  updateProfile: (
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
  ) => Promise<ActionResult>;
  createCompetition: (input: CreateCompetitionInput) => Promise<ActionResult>;
  updateCompetitionStatus: (
    competitionId: string,
    status: CompetitionStatus
  ) => Promise<ActionResult>;
  reviewActivity: (
    activityId: string,
    status: ActivityReviewStatus
  ) => Promise<ActionResult>;
  submitContactForm: (data: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => Promise<ActionResult>;
  computeLeaderboard: (options?: {
    competitionId?: string;
    timeframe?: 'week' | 'month' | 'all';
    division?: 'All' | RunnerDivision;
    search?: string;
  }) => LeaderboardEntry[];
}

const EMPTY_STATE: ClubPersistedState = {
  currentUserId: null,
  users: [],
  competitions: [],
  joinedCompetitionIdsByUser: {},
  activities: [],
  contactMessages: [],
};

const ClubContext = createContext<ClubContextValue | undefined>(undefined);

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return fallback;
}

export const ClubProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<ClubPersistedState>(EMPTY_STATE);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const showToast = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'lime') => {
      const id = `toast_${Date.now()}`;
      setToast({ id, message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadFromSupabase = useCallback(async (activeSession: Session | null) => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const authUserId = activeSession?.user?.id ?? null;
      const authEmail = activeSession?.user?.email;
      const loaded = await dataService.fetchClubData(authUserId, authEmail);
      setState({
        currentUserId: authUserId,
        users: loaded.users,
        competitions: loaded.competitions,
        joinedCompetitionIdsByUser: loaded.joinedCompetitionIdsByUser,
        activities: loaded.activities,
        contactMessages: loaded.contactMessages,
      });
    } catch (err) {
      setLoadError(
        getErrorMessage(
          err,
          'Unable to load club data from Supabase. Verify your database schema and RLS policies.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setLoadError(error.message);
        }
        const initialSession = data.session ?? null;
        setSession(initialSession);
        setAuthLoading(false);
        void loadFromSupabase(initialSession);
      })
      .catch((err) => {
        if (!mounted) return;
        setLoadError(getErrorMessage(err, 'Failed to initialize authentication session.'));
        setAuthLoading(false);
        setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession ?? null);
        setAuthLoading(false);
        void loadFromSupabase(nextSession ?? null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadFromSupabase]);

  const refreshData = useCallback(async () => {
    await loadFromSupabase(session);
  }, [loadFromSupabase, session]);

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
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
      );
  }, [currentUser, state.activities]);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (!supabase) {
      return {
        ok: false,
        error:
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data.session) {
      return {
        ok: false,
        error: 'Sign-in did not establish an active session. Please verify your email and try again.',
      };
    }

    setSession(data.session);
    await loadFromSupabase(data.session);
    showToast('Signed in successfully');
    return { ok: true };
  };

  const signUpWithEmail = async (input: SignUpInput): Promise<AuthResult> => {
    if (!supabase) {
      return {
        ok: false,
        error:
          'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.',
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          city: input.city.trim() || 'Global Club',
          division: input.division,
          preferred_terrain: input.preferredTerrain,
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data.session) {
      showToast('Check your email to confirm your account', 'neutral');
      return { ok: true, requiresEmailConfirmation: true };
    }

    setSession(data.session);
    await loadFromSupabase(data.session);
    showToast('Account created and signed in');
    return { ok: true, requiresEmailConfirmation: false };
  };

  const signOut = async (): Promise<void> => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast(error.message, 'warning');
      return;
    }
    setSession(null);
    await loadFromSupabase(null);
    showToast('Signed out', 'neutral');
  };

  const toggleJoinCompetition = async (
    competitionId: string
  ): Promise<ActionResult> => {
    if (!session?.user) {
      showToast('Sign in to join or leave competitions.', 'warning');
      return { ok: false, error: 'Authentication required' };
    }

    const alreadyJoined = joinedCompetitionIds.includes(competitionId);
    const comp = state.competitions.find((c) => c.id === competitionId);

    try {
      if (alreadyJoined) {
        await dataService.leaveCompetition(competitionId, session.user.id);
      } else {
        await dataService.joinCompetition(competitionId, session.user.id);
      }
      await loadFromSupabase(session);
      showToast(
        alreadyJoined
          ? `Left ${comp?.title ?? 'competition'}`
          : `Joined ${comp?.title ?? 'competition'}`,
        alreadyJoined ? 'neutral' : 'lime'
      );
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not update competition enrollment.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const logActivity = async (input: LogActivityInput): Promise<ActionResult> => {
    if (!session?.user) {
      const msg = 'Sign in to log a running activity.';
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }

    try {
      await dataService.createActivity({
        userId: session.user.id,
        ...input,
      });
      await loadFromSupabase(session);
      showToast(`Logged ${input.distanceKm.toFixed(1)} km to your profile`);
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to submit activity.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const deleteActivity = async (activityId: string): Promise<ActionResult> => {
    if (!session?.user) {
      return { ok: false, error: 'Authentication required' };
    }

    try {
      await dataService.deleteActivity(activityId);
      await loadFromSupabase(session);
      showToast('Activity deleted', 'neutral');
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to delete activity.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const updateProfile = async (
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
  ): Promise<ActionResult> => {
    if (!session?.user) {
      return { ok: false, error: 'Authentication required' };
    }

    try {
      await dataService.updateProfile(session.user.id, updates);
      await loadFromSupabase(session);
      showToast('Runner profile updated');
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update profile.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const createCompetition = async (
    input: CreateCompetitionInput
  ): Promise<ActionResult> => {
    if (!session?.user || currentUser?.role !== 'admin') {
      const msg = 'Admin privileges are required to create competitions.';
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }

    try {
      await dataService.createCompetition(session.user.id, input);
      await loadFromSupabase(session);
      showToast(`Created competition "${input.title.trim()}"`);
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to create competition.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const updateCompetitionStatus = async (
    competitionId: string,
    status: CompetitionStatus
  ): Promise<ActionResult> => {
    if (!session?.user || currentUser?.role !== 'admin') {
      const msg = 'Admin privileges are required to update competition status.';
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }

    try {
      await dataService.updateCompetitionStatus(competitionId, status);
      await loadFromSupabase(session);
      showToast(`Competition status changed to ${status}`, 'neutral');
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update competition status.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const reviewActivity = async (
    activityId: string,
    status: ActivityReviewStatus
  ): Promise<ActionResult> => {
    if (!session?.user || currentUser?.role !== 'admin') {
      const msg = 'Admin privileges are required to review activities.';
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }

    try {
      await dataService.reviewActivity(activityId, status);
      await loadFromSupabase(session);
      showToast(
        `Submission marked as ${status}`,
        status === 'flagged' ? 'warning' : 'lime'
      );
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update activity status.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const submitContactForm = async (data: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }): Promise<ActionResult> => {
    try {
      await dataService.submitContactMessage({
        userId: session?.user?.id ?? null,
        ...data,
      });
      showToast('Inquiry submitted');
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to submit contact inquiry.');
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
  };

  const computeLeaderboard = useCallback(
    (options?: {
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

      const weekCutoff = getDaysAgoISO(6);
      const monthPrefix = getCurrentMonthPrefix();

      const filteredActivities = state.activities.filter((act) => {
        if (act.reviewStatus !== 'approved') return false;
        if (competitionId !== 'all' && act.competitionId !== competitionId)
          return false;
        if (timeframe === 'week' && act.date < weekCutoff) return false;
        if (timeframe === 'month' && !act.date.startsWith(monthPrefix))
          return false;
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
            avgPaceSecPerKm:
              stats.distance > 0 ? stats.duration / stats.distance : 0,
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
    },
    [state.activities, state.users, currentUser]
  );

  return (
    <ClubContext.Provider
      value={{
        state,
        session,
        currentUser,
        joinedCompetitionIds,
        currentUserActivities,
        loading,
        authLoading,
        configError: !isSupabaseConfigured,
        loadError,
        toast,
        dismissToast: () => setToast(null),
        showToast,
        refreshData,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        toggleJoinCompetition,
        logActivity,
        deleteActivity,
        updateProfile,
        createCompetition,
        updateCompetitionStatus,
        reviewActivity,
        submitContactForm,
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
