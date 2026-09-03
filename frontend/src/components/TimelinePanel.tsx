// frontend/src/components/TimelinePanel.tsx
import React from 'react';
import { Pause, Play, RotateCcw, Search, StepForward } from 'lucide-react';
import { TimelineResponse } from '../types';
import { CATEGORIES, CATEGORY_IDS } from '../lib/categories';

const WINDOWS: { hours: number; label: string }[] = [
  { hours: 6, label: '6h' },
  { hours: 24, label: '24h' },
  { hours: 72, label: '3d' },
  { hours: 168, label: '7d' }
];
const STATUSES: { id: string | null; label: string }[] = [
  { id: null, label: 'All' },
  { id: 'actual', label: 'Actual' },
  { id: 'simulated', label: 'Simulated' }
];

interface TimelinePanelProps {
  timeline: TimelineResponse | null;
  selectedHours: number;
  onSelectHours: (hours: number) => void;
  selectedCategory: string | null;
  onSelectCategory: (cat: string | null) => void;
  selectedStatus: string | null;
  onSelectStatus: (status: string | null) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onResetPlayback: () => void;
}


export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  timeline,
  selectedHours,
  onSelectHours,
  selectedCategory,
  onSelectCategory,
  selectedStatus,
  onSelectStatus,
  searchQuery,
  onSearchChange,
  isPlaying,
  onTogglePlay,
  onStepForward,
  onResetPlayback
}) => {
  const buckets = timeline?.buckets || [];
  const maxBucketCount = Math.max(...buckets.map((b) => b.totalCount), 1);
  const categoryColor = selectedCategory ? CATEGORIES[selectedCategory as keyof typeof CATEGORIES]?.color : undefined;

  return (
    <section
      aria-label="Timeline and filters"
      className="panel absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-20 flex flex-col overflow-hidden animate-rise-in"
    >
      {/* Controls: one scrollable row on phones, wrapping on larger screens */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-line overflow-x-auto scroll-thin lg:flex-wrap">
        <div className="seg shrink-0" role="group" aria-label="Playback">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-pressed={isPlaying}
            className="seg-item w-8 px-0 grid place-items-center"
            title={isPlaying ? 'Pause playback' : 'Play the timeline'}
            aria-label={isPlaying ? 'Pause playback' : 'Play the timeline'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button type="button" onClick={onStepForward} className="seg-item w-8 px-0 grid place-items-center" title="Step forward 1 hour" aria-label="Step forward 1 hour">
            <StepForward className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={onResetPlayback} className="seg-item w-8 px-0 grid place-items-center" title="Reset the timeline" aria-label="Reset the timeline">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="seg shrink-0" role="group" aria-label="Time window">
          {WINDOWS.map((w) => (
            <button
              key={w.hours}
              type="button"
              onClick={() => onSelectHours(w.hours)}
              aria-pressed={selectedHours === w.hours}
              className="seg-item tabular-nums"
              title={`Last ${w.label}`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <label className="relative shrink-0 flex items-center">
          <span className="sr-only">Filter by category</span>
          {categoryColor && (
            <span className="absolute left-2.5 w-2 h-2 rounded-full pointer-events-none" style={{ backgroundColor: categoryColor }} aria-hidden="true" />
          )}
          <select
            value={selectedCategory ?? ''}
            onChange={(e) => onSelectCategory(e.target.value || null)}
            className={`field h-8 pr-2 cursor-pointer ${categoryColor ? 'pl-6' : 'pl-2.5'}`}
          >
            <option value="">All categories</option>
            {CATEGORY_IDS.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORIES[cat].label}
              </option>
            ))}
          </select>
        </label>

        <div className="seg shrink-0" role="group" aria-label="Data status">
          {STATUSES.map((st) => (
            <button
              key={st.label}
              type="button"
              onClick={() => onSelectStatus(st.id)}
              aria-pressed={selectedStatus === st.id}
              className="seg-item"
            >
              {st.label}
            </button>
          ))}
        </div>

        <label className="relative flex-1 min-w-[180px] max-w-sm flex items-center">
          <span className="sr-only">Search signals</span>
          <Search className="absolute left-2.5 w-3.5 h-3.5 text-ink-3 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search callsign, place, MMSI…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="field h-8 w-full pl-8 pr-3"
          />
        </label>

        <p className="hidden md:flex items-baseline gap-1.5 ml-auto shrink-0 text-xs text-ink-3">
          <span className="font-display text-lg font-semibold text-ink tabular-nums">{(timeline?.totalSignals || 0).toLocaleString()}</span>
          observations
        </p>
      </div>

      {/* Histogram */}
      <div className="px-3 pt-2.5 pb-1.5 h-[72px] sm:h-20 flex items-end gap-[3px] overflow-x-auto scroll-thin" role="img" aria-label={`Observations per interval over the last ${selectedHours} hours`}>
        {buckets.length > 0 ? (
          buckets.map((bucket, idx) => {
            const heightPercent = Math.max((bucket.totalCount / maxBucketCount) * 100, 4);
            const timeStr = bucket.bucketTime.slice(11, 16);
            return (
              <div
                key={idx}
                className="flex-1 min-w-[8px] h-full flex flex-col items-center justify-end group relative"
                title={`${bucket.bucketTime.slice(0, 16)}: ${bucket.totalCount} observations`}
              >
                <div className="pointer-events-none absolute top-0 hidden group-hover:block px-1.5 py-0.5 rounded-[4px] bg-raised border border-line text-[10px] font-mono whitespace-nowrap z-30 text-ink">
                  {timeStr} · {bucket.totalCount}
                </div>
                {/* the newest interval is drawn in the accent: "now" */}
                <div
                  className={`w-full rounded-t-[2px] transition-[background-color,height] duration-300 ease-out group-hover:bg-accent ${
                    idx === buckets.length - 1 ? 'bg-accent/80' : 'bg-ink-2/30'
                  }`}
                  style={{ height: `${heightPercent}%`, backgroundColor: categoryColor && idx !== buckets.length - 1 ? `${categoryColor}99` : undefined }}
                />
                <span className="h-3 text-[9px] leading-3 text-ink-3 font-mono mt-0.5 hidden sm:block">{idx % 4 === 0 ? timeStr : ''}</span>
              </div>
            );
          })
        ) : (
          <div className="w-full h-full grid place-items-center text-xs text-ink-3">No observations in this window yet.</div>
        )}
      </div>
    </section>
  );
};
