// frontend/src/components/LayerControl.tsx
// The layer list over the map: toggle a layer, fetch its source now, or read where its data comes from.
import React, { useId, useState } from 'react';
import { Activity, Building, Camera, ChevronDown, CloudRain, Info, Layers, Plane, RefreshCw, Satellite, Ship } from 'lucide-react';
import type { MapLayerSpec, SignalCategory } from '../types';

interface LayerControlProps {
  layers: MapLayerSpec[];
  activeLayers: Set<string>;
  onToggleLayer: (layerId: string) => void;
  onSyncSource: (sourceId: string) => void;
  syncingSources: Set<string>;
}

const ICON = 'w-3.5 h-3.5';
const CATEGORY_ICONS: Record<SignalCategory, React.ReactNode> = {
  earthquake: <Activity className={ICON} />,
  weather: <CloudRain className={ICON} />,
  aircraft: <Plane className={ICON} />,
  vessel: <Ship className={ICON} />,
  satellite: <Satellite className={ICON} />,
  camera: <Camera className={ICON} />,
  infrastructure: <Building className={ICON} />
};

const STATUS_TONE: Record<string, string> = {
  active: 'text-ok',
  simulated: 'text-sim'
};

// Phones open with the list folded so the map stays visible.
const startsCollapsed = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

export const LayerControl: React.FC<LayerControlProps> = ({ layers, activeLayers, onToggleLayer, onSyncSource, syncingSources }) => {
  const [isCollapsed, setIsCollapsed] = useState(startsCollapsed);
  const [expandedInfo, setExpandedInfo] = useState<string | null>(null);
  const listId = useId();

  return (
    <aside
      aria-label="Map layers"
      className="panel absolute top-3 left-3 sm:top-4 sm:left-4 z-20 w-[min(20rem,calc(100vw-1.5rem))] max-h-[calc(100%-13rem)] flex flex-col overflow-hidden animate-rise-in"
    >
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-expanded={!isCollapsed}
        aria-controls={listId}
        className="flex items-center gap-2 h-11 px-3.5 shrink-0 text-left hover:bg-raised/60 transition-colors"
      >
        <Layers className="w-4 h-4 text-accent" aria-hidden="true" />
        <span className="font-display text-[15px] font-semibold uppercase tracking-[0.1em] text-ink">Layers</span>
        <span className="tag bg-raised text-ink-2 tabular-nums">
          {activeLayers.size}/{layers.length}
        </span>
        <ChevronDown className={`ml-auto w-4 h-4 text-ink-3 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} aria-hidden="true" />
      </button>

      {!isCollapsed && (
        <ul id={listId} className="px-2 pb-2 space-y-1 overflow-y-auto scroll-thin border-t border-line pt-2">
          {layers.length === 0 &&
            [0, 1, 2, 3].map((i) => <li key={i} className="h-12 rounded-sm bg-raised/50 animate-pulse" aria-hidden="true" />)}
          {layers.map((layer) => {
            const isEnabled = activeLayers.has(layer.id);
            const isSyncing = layer.sourceId ? syncingSources.has(layer.sourceId) : false;
            const isInfoOpen = expandedInfo === layer.id;
            const status = layer.sourceStatus || 'active';

            return (
              <li
                key={layer.id}
                className={`group rounded-sm border transition-[background-color,border-color,opacity] duration-150 ${
                  isEnabled ? 'bg-base/70 border-line' : 'bg-transparent border-transparent opacity-60 hover:opacity-100'
                } hover:border-line-strong`}
              >
                <div className="flex items-center gap-1 pr-1">
                  <label className="flex items-center gap-2.5 flex-1 min-w-0 py-2 pl-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => onToggleLayer(layer.id)}
                      className="peer sr-only"
                    />
                    {/* Visual checkbox mirrors the real one (sr-only) so keyboard focus is visible */}
                    <span
                      aria-hidden="true"
                      className={`grid place-items-center w-4 h-4 rounded-[4px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-2 ${
                        isEnabled ? 'bg-accent border-accent' : 'border-line-strong'
                      }`}
                    >
                      {isEnabled && (
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-accent-ink">
                          <path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid place-items-center w-7 h-7 rounded-sm shrink-0 transition-transform duration-150 group-hover:scale-105"
                      style={{ backgroundColor: `${layer.styleSpec.color}1f`, color: layer.styleSpec.color }}
                    >
                      {CATEGORY_ICONS[layer.category]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-ink truncate">{layer.displayName}</span>
                      <span className="block text-[11px] text-ink-3 tabular-nums">{layer.activeCount.toLocaleString()} active</span>
                    </span>
                  </label>

                  {layer.sourceId && (
                    <button
                      type="button"
                      onClick={() => onSyncSource(layer.sourceId!)}
                      disabled={isSyncing}
                      aria-label={`Fetch ${layer.displayName} now`}
                      title={`Fetch ${layer.displayName} now`}
                      className="grid place-items-center w-7 h-7 rounded-sm text-ink-3 hover:text-accent hover:bg-raised transition-colors disabled:cursor-wait"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-accent' : ''}`} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setExpandedInfo(isInfoOpen ? null : layer.id)}
                    aria-expanded={isInfoOpen}
                    aria-label={`About ${layer.displayName}`}
                    className={`grid place-items-center w-7 h-7 rounded-sm transition-colors ${
                      isInfoOpen ? 'text-accent bg-accent/10' : 'text-ink-3 hover:text-ink hover:bg-raised'
                    }`}
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isInfoOpen && (
                  <div className="mx-2.5 mb-2.5 pt-2 border-t border-line text-xs text-ink-2 space-y-2 animate-fade-in">
                    <p className="leading-relaxed">{layer.description}</p>
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      <dt className="text-ink-3">Source</dt>
                      <dd className="font-mono text-ink truncate">{layer.sourceId || 'internal'}</dd>
                      <dt className="text-ink-3">Status</dt>
                      <dd className={`font-medium capitalize ${STATUS_TONE[status] ?? 'text-warn'}`}>{status.replace('_', ' ')}</dd>
                      <dt className="text-ink-3">Refresh</dt>
                      <dd className="font-mono text-ink">{layer.refreshIntervalSec}s</dd>
                      <dt className="text-ink-3">Zoom</dt>
                      <dd className="font-mono text-ink">
                        {layer.minZoom}–{layer.maxZoom}
                      </dd>
                    </dl>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
};
