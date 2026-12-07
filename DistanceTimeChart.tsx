import React, { useMemo, useState } from 'react';
import { RunActivity } from '../types';
import {
  formatDateShort,
  formatDuration,
  formatPace,
  getDaysAgoISO,
  toLocalISODate,
} from '../utils/formatters';

interface DistanceTimeChartProps {
  activities: RunActivity[];
}

interface ChartBucket {
  key: string;
  label: string;
  subLabel: string;
  distanceKm: number;
  durationSec: number;
  runs: number;
}

export const DistanceTimeChart: React.FC<DistanceTimeChartProps> = ({
  activities,
}) => {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [metric, setMetric] = useState<'distance' | 'time'>('distance');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const buckets = useMemo<ChartBucket[]>(() => {
    if (range === 'week') {
      const days: { date: string; label: string; subLabel: string }[] = [];
      for (let offset = 6; offset >= 0; offset -= 1) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const iso = toLocalISODate(d);
        days.push({
          date: iso,
          label: d.toLocaleDateString('en-US', { weekday: 'short' }),
          subLabel: formatDateShort(iso),
        });
      }
      return days.map((d) => {
        const dayActs = activities.filter((a) => a.date === d.date);
        return {
          key: d.date,
          label: d.label,
          subLabel: d.subLabel,
          distanceKm: Number(
            dayActs.reduce((s, a) => s + a.distanceKm, 0).toFixed(1)
          ),
          durationSec: dayActs.reduce((s, a) => s + a.durationSeconds, 0),
          runs: dayActs.length,
        };
      });
    }

    // Rolling 4 weeks (28 days) grouped in 7-day blocks
    const weekDefs = [
      { key: 'w1', label: 'Wk 1', start: getDaysAgoISO(27), end: getDaysAgoISO(21) },
      { key: 'w2', label: 'Wk 2', start: getDaysAgoISO(20), end: getDaysAgoISO(14) },
      { key: 'w3', label: 'Wk 3', start: getDaysAgoISO(13), end: getDaysAgoISO(7) },
      { key: 'w4', label: 'Wk 4', start: getDaysAgoISO(6), end: getDaysAgoISO(0) },
    ];

    return weekDefs.map((w) => {
      const wkActs = activities.filter((a) => a.date >= w.start && a.date <= w.end);
      return {
        key: w.key,
        label: w.label,
        subLabel: `${formatDateShort(w.start)} – ${formatDateShort(w.end)}`,
        distanceKm: Number(
          wkActs.reduce((s, a) => s + a.distanceKm, 0).toFixed(1)
        ),
        durationSec: wkActs.reduce((s, a) => s + a.durationSeconds, 0),
        runs: wkActs.length,
      };
    });
  }, [activities, range]);

  const activeBucket = useMemo(() => {
    if (selectedKey) {
      const found = buckets.find((b) => b.key === selectedKey);
      if (found) return found;
    }
    const nonZero = [...buckets].reverse().find((b) => b.distanceKm > 0);
    return nonZero ?? buckets[buckets.length - 1];
  }, [buckets, selectedKey]);

  const maxValue = useMemo(() => {
    const vals = buckets.map((b) =>
      metric === 'distance' ? b.distanceKm : Math.round(b.durationSec / 60)
    );
    return Math.max(...vals, metric === 'distance' ? 10 : 45);
  }, [buckets, metric]);

  const totalDistance = buckets.reduce((s, b) => s + b.distanceKm, 0);
  const totalSeconds = buckets.reduce((s, b) => s + b.durationSec, 0);

  return (
    <section className="bg-[#131512] border border-[#2A2F25] rounded-2xl p-5 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F4F5F0]">
            Distance & Time Tracking
          </h2>
          <p className="text-xs text-[#A3A89E] mt-0.5 tabular-nums">
            <span>{totalDistance.toFixed(1)} km logged</span>
            <span className="mx-1.5 text-[#6E7469]" aria-hidden="true">·</span>
            <span>{formatDuration(totalSeconds)} active time</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#0B0C0A] border border-[#2A2F25]">
            <button
              type="button"
              onClick={() => {
                setRange('week');
                setSelectedKey(null);
              }}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                range === 'week'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setRange('month');
                setSelectedKey(null);
              }}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                range === 'month'
                  ? 'bg-[#21251E] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Last 4 Weeks
            </button>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#0B0C0A] border border-[#2A2F25]">
            <button
              type="button"
              onClick={() => setMetric('distance')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'distance'
                  ? 'bg-[#252E1A] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Distance (km)
            </button>
            <button
              type="button"
              onClick={() => setMetric('time')}
              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'time'
                  ? 'bg-[#252E1A] text-[#C8FF00]'
                  : 'text-[#A3A89E] hover:text-[#F4F5F0]'
              }`}
            >
              Duration (min)
            </button>
          </div>
        </div>
      </div>

      {/* Selected Bucket Inspector */}
      {activeBucket && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 py-3 px-4 rounded-xl bg-[#0B0C0A] border border-[#2A2F25]">
          <div>
            <p className="text-xs text-[#A3A89E]">{activeBucket.subLabel}</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#F4F5F0]">
              {activeBucket.distanceKm.toFixed(1)} km{' '}
              <span className="text-xs font-normal text-[#A3A89E]">
                ({activeBucket.runs} {activeBucket.runs === 1 ? 'session' : 'sessions'})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-6 text-right">
            <div>
              <p className="text-xs text-[#A3A89E]">Duration</p>
              <p className="font-mono text-sm font-medium tabular-nums text-[#F4F5F0]">
                {formatDuration(activeBucket.durationSec)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A3A89E]">Avg Pace</p>
              <p className="font-mono text-sm font-medium tabular-nums text-[#C8FF00]">
                {activeBucket.distanceKm > 0
                  ? `${formatPace(activeBucket.durationSec / activeBucket.distanceKm)} /km`
                  : '--:--'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Bar Visualization */}
      <div className="mt-6">
        <div
          className="grid items-end gap-2 sm:gap-4 h-44 pt-4"
          style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}
        >
          {buckets.map((bucket) => {
            const rawVal =
              metric === 'distance'
                ? bucket.distanceKm
                : Math.round(bucket.durationSec / 60);
            const heightPct =
              rawVal > 0 ? Math.max(10, Math.round((rawVal / maxValue) * 100)) : 4;
            const isSelected = activeBucket?.key === bucket.key;

            return (
              <button
                key={bucket.key}
                type="button"
                onClick={() => setSelectedKey(bucket.key)}
                className="group flex flex-col items-center justify-end h-full gap-2 focus:outline-none cursor-pointer"
                aria-label={`${bucket.subLabel}: ${bucket.distanceKm} km, ${formatDuration(bucket.durationSec)}`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums transition-colors ${
                    isSelected
                      ? 'text-[#C8FF00] font-semibold'
                      : 'text-[#6E7469] group-hover:text-[#A3A89E]'
                  }`}
                >
                  {rawVal > 0 ? (metric === 'distance' ? `${rawVal}` : `${rawVal}m`) : '0'}
                </span>
                <div className="w-full max-w-[46px] h-28 flex items-end justify-center bg-[#0B0C0A] rounded-t-lg overflow-hidden border border-[#2A2F25]/60 p-1">
                  <div
                    className={`w-full rounded-sm transition-all duration-300 ${
                      rawVal === 0
                        ? 'bg-[#21251E]'
                        : isSelected
                        ? 'bg-[#C8FF00]'
                        : 'bg-[#5B7034] group-hover:bg-[#7C9450]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-medium transition-colors ${
                    isSelected ? 'text-[#F4F5F0]' : 'text-[#A3A89E]'
                  }`}
                >
                  {bucket.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
