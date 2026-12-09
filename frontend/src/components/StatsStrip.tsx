// frontend/src/components/StatsStrip.tsx
// The figures an analyst checks first, in one row under the navigation. Values roll in when they change.
import React from 'react';
import { formatDistanceToNowStrict } from 'date-fns';
import type { MapSummaryResponse, SourceRegistryItem, TimelineResponse } from '../types';
import { CATEGORIES, CATEGORY_IDS } from '../lib/categories';

interface StatsStripProps {
  summary: MapSummaryResponse | null;
  sources: SourceRegistryItem[];
  timeline: TimelineResponse | null;
  eventCount: number;
  hours: number;
}

const windowLabel = (h: number) => (h <= 24 ? `${h} h` : `${h / 24} days`);

const Stat: React.FC<{ label: string; value: React.ReactNode; hint?: string; accent?: boolean }> = ({ label, value, hint, accent }) => (
  <div className="flex flex-col justify-center gap-0.5 px-4 first:pl-0 sm:first:pl-4 border-l border-line first:border-l-0 sm:first:border-l shrink-0">
    <span className="eyebrow whitespace-nowrap">{label}</span>
    <span className="flex items-baseline gap-1.5">
      {/* key = value: a changed figure re-mounts and rolls in */}
      <span key={String(value)} className={`font-display text-[22px] leading-none font-semibold tabular-nums animate-tick ${accent ? 'text-accent' : 'text-ink'}`}>
        {value}
      </span>
      {hint && <span className="text-[11px] text-ink-3 whitespace-nowrap">{hint}</span>}
    </span>
  </div>
);

export const StatsStrip: React.FC<StatsStripProps> = ({ summary, sources, timeline, eventCount, hours }) => {
  const live = sources.filter((s) => s.isLive);
  const liveHealthy = live.filter((s) => s.status === 'active').length;
  const breakdown = summary?.categoryBreakdown ?? {};
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const updated = summary?.lastUpdated ? formatDistanceToNowStrict(new Date(summary.lastUpdated), { addSuffix: true }) : '—';

  return (
    <section
      aria-label="Workspace summary"
      className="relative z-20 shrink-0 h-[60px] flex items-stretch bg-base border-b border-line overflow-x-auto scroll-thin px-3 sm:px-0"
    >
      <div className="flex items-stretch py-2.5">
        <Stat label="Active signals" value={summary ? summary.activeSignalsCount.toLocaleString() : '—'} accent />
        <Stat label={`Last ${windowLabel(hours)}`} value={timeline ? timeline.totalSignals.toLocaleString() : '—'} hint="observations" />
        <Stat label="Live sources" value={sources.length ? `${liveHealthy}/${live.length}` : '—'} hint="healthy" />
        <Stat label="Correlations" value={eventCount} />
        <Stat label="Updated" value={<span className="text-[16px] font-medium">{updated}</span>} />
      </div>

      {/* Category mix: proportional bar + legend, desktop only */}
      {total > 0 && (
        <div className="hidden lg:flex flex-1 min-w-[260px] flex-col justify-center gap-1.5 px-4 border-l border-line">
          <div className="flex h-1.5 rounded-full overflow-hidden bg-raised" role="img" aria-label="Signals by category">
            {CATEGORY_IDS.filter((c) => breakdown[c]).map((c) => (
              <span
                key={c}
                title={`${CATEGORIES[c].label}: ${breakdown[c]}`}
                className="h-full transition-[width] duration-500 ease-out"
                style={{ width: `${(breakdown[c] / total) * 100}%`, backgroundColor: CATEGORIES[c].color }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-3">
            {CATEGORY_IDS.filter((c) => breakdown[c]).map((c) => (
              <li key={c} className="flex items-center gap-1 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CATEGORIES[c].color }} aria-hidden="true" />
                {CATEGORIES[c].label} <span className="text-ink-2 tabular-nums">{breakdown[c]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
