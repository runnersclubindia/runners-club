import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Flag,
  Lock,
  Mail,
  Plus,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useClub } from '../context/ClubContext';
import {
  CompetitionCadence,
  CompetitionCategory,
  CompetitionStatus,
} from '../types';
import { formatDateShort, formatPace, toLocalISODate } from '../utils/formatters';

export const AdminPage: React.FC = () => {
  const {
    state,
    currentUser,
    authLoading,
    createCompetition,
    updateCompetitionStatus,
    reviewActivity,
  } = useClub();

  const [activeTab, setActiveTab] = useState<
    'submissions' | 'competitions' | 'runners' | 'messages'
  >('submissions');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Competition Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [cadence, setCadence] = useState<CompetitionCadence>('weekly');
  const [category, setCategory] = useState<CompetitionCategory>('distance');
  const [targetKm, setTargetKm] = useState('40');
  const [startDate, setStartDate] = useState(() => toLocalISODate());
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return toLocalISODate(d);
  });
  const [rewardSummary, setRewardSummary] = useState('Club Finisher Digital Crest');
  const [badgeTitle, setBadgeTitle] = useState('40K Sprint Finisher');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const pendingCount = useMemo(
    () => state.activities.filter((a) => a.reviewStatus === 'pending').length,
    [state.activities]
  );

  const totalKm = useMemo(
    () => state.activities.reduce((s, a) => s + a.distanceKm, 0),
    [state.activities]
  );

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-[#A3A89E]">
        Verifying administrator permissions...
      </div>
    );
  }

  // Enforce strict role check on UI; Supabase RLS enforces the same check server-side
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#191C17] border border-[#2A2F25] flex items-center justify-center mx-auto text-[#C8FF00]">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#C8FF00]">ROLE-PROTECTED AREA</p>
          <h1 className="font-display text-4xl font-bold text-[#F4F5F0]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#A3A89E] max-w-md mx-auto leading-relaxed">
            {currentUser
              ? `Your account (${currentUser.handle}) currently has the "runner" role. Club operations are restricted to accounts with the "admin" role enforced by Supabase Row Level Security.`
              : 'Sign in with an administrator account to manage club competitions, review activity submissions, and read support inquiries.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={currentUser ? '/dashboard' : '/auth'}
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold"
          >
            <span>{currentUser ? 'Return to Dashboard' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateCompetition = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (title.trim().length < 3) {
      setFormError('Enter a competition title (at least 3 characters).');
      return;
    }
    const km = parseFloat(targetKm);
    if (!km || km < 5) {
      setFormError('Enter a target distance of at least 5 km.');
      return;
    }

    setCreating(true);
    const result = await createCompetition({
      title,
      subtitle:
        subtitle ||
        `${cadence === 'weekly' ? 'Weekly' : 'Monthly'} ${km}K open challenge.`,
      cadence,
      category,
      targetKm: km,
      startDate,
      endDate,
      rewardSummary,
      badgeTitle,
      description:
        description ||
        `Open free-entry ${cadence} running competition targeting ${km} kilometers.`,
    });
    setCreating(false);

    if (!result.ok) {
      setFormError(result.error ?? 'Failed to publish competition.');
      return;
    }

    setTitle('');
    setSubtitle('');
    setDescription('');
    setShowCreateForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#2A2F25]">
        <div>
          <p className="text-xs font-medium text-[#C8FF00] mb-2">
            Administrator Console · RLS Role-Protected
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
            ADMIN DASHBOARD
          </h1>
          <p className="mt-2 text-sm text-[#A3A89E] max-w-2xl">
            Manage weekly and monthly competitions, manually review submitted activities, and view member inquiries. All write operations are validated by Supabase Row Level Security.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('competitions');
            setShowCreateForm((v) => !v);
          }}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] transition-colors inline-flex items-center gap-2 cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Competition</span>
        </button>
      </div>

      {/* Manual Review Clarification */}
      <div className="p-4 rounded-2xl bg-[#191C17] border border-[#2A2F25] flex items-start gap-3 text-xs text-[#D6DBD0]">
        <ShieldAlert className="w-4 h-4 text-[#C8FF00] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[#F4F5F0]">Manual Moderation:</strong> Flagging an activity excludes it from public leaderboards via Supabase RLS. Automated GPS fraud detection is not enabled.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Registered Runners</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {state.users.length}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Active Competitions</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#C8FF00] mt-1">
            {state.competitions.filter((c) => c.status === 'active').length}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Logged Volume</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
            {totalKm.toFixed(1)} km
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25]">
          <p className="text-xs text-[#A3A89E]">Pending Review</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-amber-300 mt-1">
            {pendingCount}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-[#131512] border border-[#2A2F25] overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('submissions')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'submissions'
              ? 'bg-[#C8FF00] text-[#0B0C0A]'
              : 'text-[#A3A89E] hover:text-[#F4F5F0]'
          }`}
        >
          Activity Submissions ({state.activities.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('competitions')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'competitions'
              ? 'bg-[#C8FF00] text-[#0B0C0A]'
              : 'text-[#A3A89E] hover:text-[#F4F5F0]'
          }`}
        >
          Competitions ({state.competitions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('runners')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'runners'
              ? 'bg-[#C8FF00] text-[#0B0C0A]'
              : 'text-[#A3A89E] hover:text-[#F4F5F0]'
          }`}
        >
          Runners ({state.users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('messages')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'messages'
              ? 'bg-[#C8FF00] text-[#0B0C0A]'
              : 'text-[#A3A89E] hover:text-[#F4F5F0]'
          }`}
        >
          Contact Inbox ({state.contactMessages.length})
        </button>
      </div>

      {/* Tab 1: Activity Submissions Moderation */}
      {activeTab === 'submissions' && (
        <div className="bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#2A2F25] flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
              Recent Activity Queue
            </h2>
            <span className="text-xs text-[#A3A89E]">
              Flagging an entry excludes it from the public leaderboard
            </span>
          </div>

          {state.activities.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#A3A89E]">
              No activities have been submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-[#2A2F25]/80">
              {state.activities.map((act) => {
                const pace =
                  act.distanceKm > 0 ? act.durationSeconds / act.distanceKm : 0;
                return (
                  <div
                    key={act.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F4F5F0]">
                        {act.runnerName}{' '}
                        <span className="font-normal text-[#A3A89E]">
                          — {act.title}
                        </span>
                      </p>
                      <p className="text-xs text-[#A3A89E] mt-1 font-mono tabular-nums">
                        <span>{formatDateShort(act.date)}</span>
                        <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                        <span className="text-[#F4F5F0]">{act.distanceKm.toFixed(1)} km</span>
                        <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                        <span>{formatPace(pace)} /km</span>
                        <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                        <span>{act.terrain}</span>
                        <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
                        <span
                          className={
                            act.reviewStatus === 'approved'
                              ? 'text-[#C8FF00]'
                              : act.reviewStatus === 'pending'
                              ? 'text-amber-300'
                              : 'text-red-400'
                          }
                        >
                          Status: {act.reviewStatus}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void reviewActivity(act.id, 'approved')}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          act.reviewStatus === 'approved'
                            ? 'bg-[#252E1A] text-[#C8FF00] border border-[#5B7034]'
                            : 'bg-[#0B0C0A] border border-[#2A2F25] text-[#F4F5F0] hover:border-[#5B7034]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void reviewActivity(act.id, 'flagged')}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          act.reviewStatus === 'flagged'
                            ? 'bg-red-950/60 text-red-300 border border-red-500/50'
                            : 'bg-[#0B0C0A] border border-[#2A2F25] text-[#A3A89E] hover:text-red-300'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Flag</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Competition Management & Creation */}
      {activeTab === 'competitions' && (
        <div className="space-y-6">
          {showCreateForm && (
            <form
              onSubmit={handleCreateCompetition}
              className="p-6 sm:p-8 rounded-2xl bg-[#131512] border border-[#5B7034] space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
                  Create Free Club Competition
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs text-[#A3A89E] hover:text-[#F4F5F0] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adm-title" className="block text-xs font-medium text-[#D6DBD0]">
                    Competition Title
                  </label>
                  <input
                    id="adm-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="First Week 40K Block"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="adm-sub" className="block text-xs font-medium text-[#D6DBD0]">
                    Short Subtitle
                  </label>
                  <input
                    id="adm-sub"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Seven days of aerobic base building."
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adm-cadence" className="block text-xs font-medium text-[#D6DBD0]">
                    Cadence
                  </label>
                  <select
                    id="adm-cadence"
                    value={cadence}
                    onChange={(e) => setCadence(e.target.value as CompetitionCadence)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0]"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="adm-cat" className="block text-xs font-medium text-[#D6DBD0]">
                    Category
                  </label>
                  <select
                    id="adm-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CompetitionCategory)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0]"
                  >
                    <option value="distance">Distance</option>
                    <option value="elevation">Elevation</option>
                    <option value="streak">Streak</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="adm-km" className="block text-xs font-medium text-[#D6DBD0]">
                    Target Distance (km)
                  </label>
                  <input
                    id="adm-km"
                    type="number"
                    min="5"
                    value={targetKm}
                    onChange={(e) => setTargetKm(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono text-[#F4F5F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adm-start" className="block text-xs font-medium text-[#D6DBD0]">
                    Start Date
                  </label>
                  <input
                    id="adm-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono text-[#F4F5F0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="adm-end" className="block text-xs font-medium text-[#D6DBD0]">
                    End Date
                  </label>
                  <input
                    id="adm-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono text-[#F4F5F0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adm-badge" className="block text-xs font-medium text-[#D6DBD0]">
                    Finisher Badge Title
                  </label>
                  <input
                    id="adm-badge"
                    type="text"
                    value={badgeTitle}
                    onChange={(e) => setBadgeTitle(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="adm-reward" className="block text-xs font-medium text-[#D6DBD0]">
                    Club Recognition (Non-monetary)
                  </label>
                  <input
                    id="adm-reward"
                    type="text"
                    value={rewardSummary}
                    onChange={(e) => setRewardSummary(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="adm-desc" className="block text-xs font-medium text-[#D6DBD0]">
                  Description
                </label>
                <textarea
                  id="adm-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline the training objective and structure."
                  className="w-full p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0]"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {creating ? 'Publishing...' : 'Publish Competition'}
              </button>
            </form>
          )}

          <div className="bg-[#131512] border border-[#2A2F25] rounded-2xl divide-y divide-[#2A2F25]/80">
            {state.competitions.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#A3A89E]">
                No competitions found in Supabase yet.
              </div>
            ) : (
              state.competitions.map((comp) => (
                <div
                  key={comp.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F4F5F0]">
                      {comp.title}
                    </h3>
                    <p className="text-xs text-[#A3A89E] mt-0.5 capitalize">
                      {comp.cadence} · {comp.targetKm} km target ·{' '}
                      {comp.participantCount.toLocaleString()} runners
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label htmlFor={`status-${comp.id}`} className="sr-only">
                      Competition Status
                    </label>
                    <select
                      id={`status-${comp.id}`}
                      value={comp.status}
                      onChange={(e) =>
                        void updateCompetitionStatus(
                          comp.id,
                          e.target.value as CompetitionStatus
                        )
                      }
                      className="min-h-[40px] px-3 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-xs font-medium text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                    >
                      <option value="active">Active</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Runners Directory */}
      {activeTab === 'runners' && (
        <div className="bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#2A2F25] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#C8FF00]" />
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
              Club Member Directory
            </h2>
          </div>
          <div className="divide-y divide-[#2A2F25]/80">
            {state.users.map((u) => {
              const userActs = state.activities.filter((a) => a.userId === u.id);
              const km = userActs.reduce((s, a) => s + a.distanceKm, 0);
              return (
                <div
                  key={u.id}
                  className="p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#0B0C0A] border border-[#2A2F25] flex items-center justify-center font-mono text-xs font-semibold text-[#C8FF00] shrink-0">
                      {u.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F4F5F0] truncate">
                        {u.fullName}
                      </p>
                      <p className="text-xs text-[#A3A89E] truncate">
                        {u.handle} · {u.city || 'Global Club'} · {u.division} ·{' '}
                        <span className="capitalize">{u.role}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-sm font-semibold text-[#F4F5F0]">
                      {km.toFixed(1)} km
                    </p>
                    <p className="text-xs text-[#A3A89E]">
                      {userActs.length} {userActs.length === 1 ? 'run' : 'runs'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Contact Inquiries Inbox (Admin-only via RLS) */}
      {activeTab === 'messages' && (
        <div className="bg-[#131512] border border-[#2A2F25] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#2A2F25] flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#C8FF00]" />
            <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
              Contact Inquiries
            </h2>
          </div>
          {state.contactMessages.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#A3A89E]">
              No support messages submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-[#2A2F25]/80">
              {state.contactMessages.map((msg) => (
                <div key={msg.id} className="p-5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F4F5F0]">
                      {msg.name}{' '}
                      <span className="font-mono text-xs font-normal text-[#A3A89E]">
                        ({msg.email})
                      </span>
                    </p>
                    <span className="text-xs text-[#C8FF00]">{msg.topic}</span>
                  </div>
                  <p className="text-sm text-[#D6DBD0] leading-relaxed">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
