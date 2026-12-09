// frontend/src/components/Navbar.tsx
// Top navigation: brand, the workspace views (active one underlined in the accent), region, stream state, sync.
import React, { useEffect, useState } from 'react';
import { Database, Map as MapIcon, MapPin, Network, RefreshCw, Settings } from 'lucide-react';
import type { SavedRegion } from '../types';
import type { StreamStatus } from '../hooks/useEventStream';

export type WorkspaceView = 'map' | 'events' | 'sources';

interface NavbarProps {
  regions: SavedRegion[];
  currentRegion: SavedRegion | null;
  onSelectRegion: (region: SavedRegion) => void;
  activeView: WorkspaceView;
  onOpenMap: () => void;
  onOpenEvents: () => void;
  onOpenSources: () => void;
  onRefreshAll: () => void;
  isRefreshing: boolean;
  eventCount: number;
  streamStatus: StreamStatus;
}

const STREAM_BADGE: Record<StreamStatus, { label: string; dot: string; title: string }> = {
  live: { label: 'Live', dot: 'bg-ok', title: 'Receiving live updates from the ingestion worker' },
  connecting: { label: 'Connecting', dot: 'bg-warn', title: 'Opening live update stream' },
  reconnecting: { label: 'Polling', dot: 'bg-warn', title: 'Live stream unavailable; refreshing periodically' }
};

const useUtcClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toUTCString().slice(17, 25);
};

const NavTab: React.FC<{
  active: boolean;
  onClick?: () => void;
  href?: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  testId?: string;
}> = ({ active, onClick, href, icon, label, badge, testId }) => {
  const cls = `group relative flex items-center gap-2 h-14 px-2.5 lg:px-3 text-[13px] font-medium transition-colors duration-150 ${
    active ? 'text-ink' : 'text-ink-2 hover:text-ink'
  }`;
  const inner = (
    <>
      <span className={`transition-colors ${active ? 'text-accent' : 'text-ink-3 group-hover:text-ink-2'}`} aria-hidden="true">
        {icon}
      </span>
      <span className="hidden lg:inline">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-warn/15 text-warn text-[10px] font-semibold tabular-nums">
          {badge}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`absolute left-2 right-2 bottom-0 h-0.5 rounded-full bg-accent origin-center transition-transform duration-200 ease-out ${
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
        }`}
      />
    </>
  );
  return href ? (
    <a href={href} className={cls} aria-label={label}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls} aria-current={active ? 'page' : undefined} aria-label={label} data-testid={testId}>
      {inner}
    </button>
  );
};

export const Navbar: React.FC<NavbarProps> = ({
  regions,
  currentRegion,
  onSelectRegion,
  activeView,
  onOpenMap,
  onOpenEvents,
  onOpenSources,
  onRefreshAll,
  isRefreshing,
  eventCount,
  streamStatus
}) => {
  const badge = STREAM_BADGE[streamStatus];
  const utc = useUtcClock();

  return (
    <header className="relative z-30 h-14 shrink-0 flex items-center gap-1 sm:gap-3 px-3 sm:px-4 bg-base/95 backdrop-blur-md border-b border-line">
      {/* Brand */}
      <a href="/" className="flex items-center gap-2.5 pr-1 sm:pr-3 shrink-0 rounded-sm" aria-label="OverLook home">
        <img src="/favicon.svg?v=6" alt="" width={26} height={26} className="w-[26px] h-[26px]" />
        <span className="hidden sm:inline font-display text-[19px] font-semibold uppercase tracking-[0.12em] text-ink">OverLook</span>
      </a>

      {/* Views */}
      <nav aria-label="Workspace" className="flex items-center sm:border-l sm:border-line sm:pl-2">
        <NavTab active={activeView === 'map'} onClick={onOpenMap} icon={<MapIcon className="w-4 h-4" />} label="Map" />
        <NavTab
          active={activeView === 'events'}
          onClick={onOpenEvents}
          icon={<Network className="w-4 h-4" />}
          label="Correlations"
          badge={eventCount}
          testId="open-events"
        />
        <NavTab active={activeView === 'sources'} onClick={onOpenSources} icon={<Database className="w-4 h-4" />} label="Sources" testId="open-sources" />
        <NavTab active={false} href="/settings" icon={<Settings className="w-4 h-4" />} label="Settings" />
      </nav>

      <div className="flex-1" />

      {/* Utilities */}
      <label className="relative flex items-center min-w-0">
        <span className="sr-only">Jump to region</span>
        <MapPin className="absolute left-2.5 w-3.5 h-3.5 text-ink-3 pointer-events-none" aria-hidden="true" />
        <select
          value={currentRegion?.id || ''}
          onChange={(e) => {
            const reg = regions.find((r) => r.id === e.target.value);
            if (reg) onSelectRegion(reg);
          }}
          className="field pl-7 pr-2 max-w-[120px] sm:max-w-[180px] xl:max-w-[220px] truncate cursor-pointer"
        >
          <option value="" disabled>
            Jump to region
          </option>
          {regions.map((reg) => (
            <option key={reg.id} value={reg.id}>
              {reg.name}
            </option>
          ))}
        </select>
      </label>

      <div
        title={badge.title}
        className="hidden lg:flex items-center gap-2 h-9 px-3 rounded-sm border border-line text-xs text-ink-2"
        role="status"
      >
        <span className="relative flex w-2 h-2" aria-hidden="true">
          {streamStatus === 'live' && <span className="absolute inset-0 rounded-full bg-ok/60 animate-ping" />}
          <span className={`relative w-2 h-2 rounded-full ${badge.dot}`} />
        </span>
        <span>{badge.label}</span>
      </div>

      <div className="hidden xl:flex items-center h-9 px-3 rounded-sm border border-line font-mono text-xs text-ink-2 tabular-nums" aria-label="Current time, UTC">
        {utc} <span className="ml-1.5 text-ink-3">UTC</span>
      </div>

      <button
        type="button"
        onClick={onRefreshAll}
        disabled={isRefreshing}
        title="Fetch every source now"
        className="btn-primary w-9 px-0 sm:w-auto sm:px-3.5"
      >
        <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span className="hidden sm:inline">{isRefreshing ? 'Syncing…' : 'Sync all'}</span>
        <span className="sr-only sm:hidden">Sync all sources</span>
      </button>
    </header>
  );
};
