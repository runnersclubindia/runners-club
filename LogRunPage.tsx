import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Upload } from 'lucide-react';
import { useClub } from '../context/ClubContext';
import { RunTerrain } from '../types';
import { formatPace, toLocalISODate } from '../utils/formatters';

const DISTANCE_PRESETS = [
  { label: '5K', km: '5.0' },
  { label: '10K', km: '10.0' },
  { label: '15K', km: '15.0' },
  { label: 'Half (21.1K)', km: '21.1' },
];

export const LogRunPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { state, currentUser, joinedCompetitionIds, logActivity } = useClub();

  const initialCompId =
    searchParams.get('competition') || joinedCompetitionIds[0] || '';

  const [title, setTitle] = useState('Morning Aerobic Run');
  const [date, setDate] = useState(() => toLocalISODate());
  const [distanceKm, setDistanceKm] = useState('8.5');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('41');
  const [seconds, setSeconds] = useState('15');
  const [elevationGainM, setElevationGainM] = useState('65');
  const [terrain, setTerrain] = useState<RunTerrain>('Road');
  const [competitionId, setCompetitionId] = useState(initialCompId);
  const [notes, setNotes] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const numericDistance = parseFloat(distanceKm) || 0;
  const totalSeconds =
    (parseInt(hours, 10) || 0) * 3600 +
    (parseInt(minutes, 10) || 0) * 60 +
    (parseInt(seconds, 10) || 0);

  const liveStats = useMemo(() => {
    if (numericDistance <= 0 || totalSeconds <= 0) {
      return { paceText: '--:--', speedText: '0.0' };
    }
    const secPerKm = totalSeconds / numericDistance;
    const kmPerHour = numericDistance / (totalSeconds / 3600);
    return {
      paceText: formatPace(secPerKm),
      speedText: kmPerHour.toFixed(1),
    };
  }, [numericDistance, totalSeconds]);

  const activeCompetitions = useMemo(
    () => state.competitions.filter((c) => c.status === 'active'),
    [state.competitions]
  );

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <p className="text-xs font-medium text-[#C8FF00]">ACTIVITY SUBMISSION</p>
        <h1 className="font-display text-4xl font-bold text-[#F4F5F0]">
          Sign in to log a running activity
        </h1>
        <p className="text-sm text-[#A3A89E]">
          Sign in or register an account to record your distance, pace, and competition progress.
        </p>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold"
        >
          <span>Sign In / Register</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 2) {
      setError('Give your run a short title (e.g., Park Loop Tempo).');
      return;
    }
    if (numericDistance < 0.5 || numericDistance > 300) {
      setError('Enter a distance between 0.5 km and 300 km.');
      return;
    }
    if (totalSeconds < 60) {
      setError('Enter a valid run duration (at least 1 minute).');
      return;
    }

    setSubmitting(true);
    const result = await logActivity({
      title,
      date,
      distanceKm: numericDistance,
      durationSeconds: totalSeconds,
      elevationGainM: parseInt(elevationGainM, 10) || 0,
      terrain,
      competitionId: competitionId || undefined,
      notes,
      attachmentName: attachmentName || undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to save activity.');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-[#2A2F25]">
        <p className="text-xs font-medium text-[#C8FF00] mb-1.5">
          Activity Submission · Live Database Sync
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#F4F5F0]">
          LOG A RUNNING SESSION
        </h1>
        <p className="mt-2 text-sm text-[#A3A89E] max-w-2xl">
          Submit your distance, time, and elevation. Your dashboard charts, active competition progress, achievements, and leaderboard totals update immediately.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-[#131512] border border-[#2A2F25] rounded-2xl p-5 sm:p-8 space-y-6"
          noValidate
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          {/* Quick Distance Presets */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#A3A89E]">
              Quick Distance Preset
            </span>
            <div className="grid grid-cols-4 gap-2">
              {DISTANCE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDistanceKm(preset.km)}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold font-mono transition-colors cursor-pointer ${
                    distanceKm === preset.km
                      ? 'bg-[#C8FF00] text-[#0B0C0A]'
                      : 'bg-[#0B0C0A] border border-[#2A2F25] text-[#F4F5F0] hover:border-[#5B7034]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="run-title" className="block text-xs font-medium text-[#D6DBD0]">
                Run Title
              </label>
              <input
                id="run-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Riverfront 10K Tempo"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="run-date" className="block text-xs font-medium text-[#D6DBD0]">
                Activity Date
              </label>
              <input
                id="run-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm font-mono text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="run-distance" className="block text-xs font-medium text-[#D6DBD0]">
                Distance (km)
              </label>
              <input
                id="run-distance"
                type="number"
                step="0.1"
                min="0.5"
                max="300"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-base font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="run-elevation" className="block text-xs font-medium text-[#D6DBD0]">
                Elevation Gain (meters)
              </label>
              <input
                id="run-elevation"
                type="number"
                min="0"
                max="8000"
                value={elevationGainM}
                onChange={(e) => setElevationGainM(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-base font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              />
            </div>
          </div>

          {/* Duration H / M / S */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#D6DBD0]">
              Duration (Hours · Minutes · Seconds)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <input
                  type="number"
                  min="0"
                  max="24"
                  aria-label="Hours"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-base font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                />
                <span className="text-[11px] text-[#6E7469] mt-1 block">Hours</span>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  aria-label="Minutes"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-base font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                />
                <span className="text-[11px] text-[#6E7469] mt-1 block">Minutes</span>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  aria-label="Seconds"
                  value={seconds}
                  onChange={(e) => setSeconds(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-base font-mono tabular-nums text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
                />
                <span className="text-[11px] text-[#6E7469] mt-1 block">Seconds</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="run-terrain" className="block text-xs font-medium text-[#D6DBD0]">
                Surface / Terrain
              </label>
              <select
                id="run-terrain"
                value={terrain}
                onChange={(e) => setTerrain(e.target.value as RunTerrain)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              >
                <option value="Road">Road</option>
                <option value="Trail">Trail</option>
                <option value="Track">Track</option>
                <option value="Treadmill">Treadmill</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="run-comp" className="block text-xs font-medium text-[#D6DBD0]">
                Assign to Competition
              </label>
              <select
                id="run-comp"
                value={competitionId}
                onChange={(e) => setCompetitionId(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] focus:outline-none focus:border-[#C8FF00]"
              >
                <option value="">General Club Log (No specific event)</option>
                {activeCompetitions.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.title} ({comp.cadence})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional reference filename */}
          <div className="space-y-1.5">
            <label htmlFor="run-file" className="block text-xs font-medium text-[#D6DBD0]">
              Optional GPX / Watch Reference Filename
            </label>
            <label
              htmlFor="run-file"
              className="flex items-center justify-between gap-3 min-h-[48px] px-4 rounded-xl bg-[#0B0C0A] border border-dashed border-[#2A2F25] hover:border-[#5B7034] cursor-pointer transition-colors"
            >
              <span className="text-xs text-[#A3A89E] truncate">
                {attachmentName || 'Attach a GPX or watch screenshot reference name'}
              </span>
              <Upload className="w-4 h-4 text-[#C8FF00] shrink-0" />
              <input
                id="run-file"
                type="file"
                accept=".gpx,.fit,.png,.jpg,.jpeg"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setAttachmentName(file ? file.name : '');
                }}
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="run-notes" className="block text-xs font-medium text-[#D6DBD0]">
              Session Notes (Optional)
            </label>
            <textarea
              id="run-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did your splits and effort feel?"
              className="w-full p-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25] text-sm text-[#F4F5F0] placeholder:text-[#6E7469] focus:outline-none focus:border-[#C8FF00]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#C8FF00] text-[#0B0C0A] text-sm font-bold hover:bg-[#D6FF3D] active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Saving Run...' : 'Submit Running Activity'}</span>
          </button>
        </form>

        {/* Right Live Split Calculator */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-[#191C17] border border-[#5B7034]/70 space-y-5">
            <div>
              <p className="text-xs text-[#A3A89E]">Live Split Preview</p>
              <h2 className="font-display text-2xl font-bold text-[#F4F5F0] mt-0.5">
                Calculated Metrics
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#2A2F25]">
              <div>
                <p className="text-xs text-[#A3A89E]">Average Pace</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#C8FF00] mt-1">
                  {liveStats.paceText}
                  <span className="text-xs font-normal text-[#A3A89E] ml-1">/km</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A3A89E]">Avg Speed</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#F4F5F0] mt-1">
                  {liveStats.speedText}
                  <span className="text-xs font-normal text-[#A3A89E] ml-1">km/h</span>
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#2A2F25] text-xs text-[#D6DBD0] space-y-1.5">
              <p>
                Logging as <strong className="text-[#F4F5F0]">{currentUser.fullName}</strong>
              </p>
              <p className="text-[#A3A89E]">
                Saved directly to your account in Supabase and queued for club review.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#131512] border border-[#2A2F25] flex items-start gap-3 text-xs text-[#A3A89E]">
            <Info className="w-4 h-4 text-[#7C9450] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[#F4F5F0]">Honor-System Logging:</strong> Activities are self-reported and reviewed manually by club administrators. Automated GPS fraud detection is not enabled.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
