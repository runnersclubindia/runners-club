import { ClubPersistedState } from '../types';
import {
  SEED_ACTIVITIES,
  SEED_COMPETITIONS,
  SEED_JOINED_COMPETITIONS,
  SEED_USERS,
} from '../data/demoData';

const STORAGE_KEY = 'runners_club_demo_state_v1';

/**
 * Data Service Abstraction Layer (Demo Mode -> Supabase Ready)
 *
 * Currently persists state to localStorage with realistic seed data.
 * To migrate to Supabase later:
 * 1. Initialize createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 * 2. Replace loadState / saveState calls with table queries:
 *    - supabase.from('profiles')
 *    - supabase.from('competitions')
 *    - supabase.from('competition_participants')
 *    - supabase.from('activities')
 *    - supabase.from('contact_messages')
 */
export const dataService = {
  getInitialSeedState(): ClubPersistedState {
    return {
      currentUserId: SEED_USERS[0].id,
      users: SEED_USERS,
      competitions: SEED_COMPETITIONS,
      joinedCompetitionIdsByUser: SEED_JOINED_COMPETITIONS,
      activities: SEED_ACTIVITIES,
      contactMessages: [],
    };
  },

  loadState(): ClubPersistedState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return this.getInitialSeedState();
      }
      const parsed = JSON.parse(raw) as Partial<ClubPersistedState>;
      if (!parsed.users || !parsed.competitions || !parsed.activities) {
        return this.getInitialSeedState();
      }
      return {
        currentUserId: parsed.currentUserId !== undefined ? parsed.currentUserId : SEED_USERS[0].id,
        users: parsed.users,
        competitions: parsed.competitions,
        joinedCompetitionIdsByUser: parsed.joinedCompetitionIdsByUser ?? SEED_JOINED_COMPETITIONS,
        activities: parsed.activities,
        contactMessages: parsed.contactMessages ?? [],
      };
    } catch {
      return this.getInitialSeedState();
    }
  },

  saveState(state: ClubPersistedState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  },

  resetDemoState(): ClubPersistedState {
    const fresh = this.getInitialSeedState();
    this.saveState(fresh);
    return fresh;
  },
};
