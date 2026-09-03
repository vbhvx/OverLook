// frontend/src/components/SourceRegistryModal.tsx
import React from 'react';
import { Database, ExternalLink, RefreshCw } from 'lucide-react';
import { SourceRegistryItem } from '../types';
import { Modal } from './ui/Modal';

const STATUS_STYLE: Record<string, { dot: string; text: string }> = {
  active: { dot: 'bg-ok', text: 'text-ok' },
  rate_limited: { dot: 'bg-warn', text: 'text-warn' },
  degraded: { dot: 'bg-warn', text: 'text-warn' },
  disabled: { dot: 'bg-danger', text: 'text-danger' }
};

interface SourceRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sources: SourceRegistryItem[];
  onSyncSource: (sourceId: string) => void;
  syncingSources: Set<string>;
}

export const SourceRegistryModal: React.FC<SourceRegistryModalProps> = ({
  isOpen,
  onClose,
  sources,
  onSyncSource,
  syncingSources
}) => {
  const live = sources.filter((s) => s.isLive);
  const samples = sources.filter((s) => !s.isLive);

  const renderRow = (src: SourceRegistryItem, index: number) => {
    const isSyncing = syncingSources.has(src.id);
    const st = STATUS_STYLE[src.status] ?? { dot: 'bg-sim', text: 'text-sim' };
    return (
      <li
        key={src.id}
        className="group grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] gap-3 lg:gap-6 items-start lg:items-center p-4 rounded border border-line bg-base/50 transition-[border-color,transform] duration-150 hover:border-line-strong hover:translate-x-0.5 animate-rise-in"
        style={{ animationDelay: `${index * 40}ms` }}
      >
        <div className="min-w-0 flex gap-3">
          <span className="font-mono text-[11px] text-ink-3 pt-0.5 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm text-ink">{src.name}</span>
              {src.isLive ? <span className="tag bg-ok/10 text-ok">Live API</span> : <span className="tag bg-sim/10 text-sim">Sample</span>}
            </div>
            <p className="mt-1 text-xs text-ink-3">
              <span className="capitalize">{src.category}</span> · {src.providerType} ·{' '}
              <span className="tabular-nums text-ink-2">{src.activeRecordCount.toLocaleString()}</span> records
            </p>
            <ul className="mt-2 flex flex-wrap gap-1">
              {src.supportedCapabilities.map((cap) => (
                <li key={cap} className="tag bg-raised text-ink-2 font-mono font-normal">
                  {cap}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs pl-7 lg:pl-0">
          <dt className="text-ink-3">Status</dt>
          <dd className={`flex items-center gap-1.5 font-medium capitalize ${st.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} aria-hidden="true" />
            {src.status.replace('_', ' ')}
          </dd>
          <dt className="text-ink-3">License</dt>
          <dd className="text-ink-2">{src.licenseStatus}</dd>
          <dt className="text-ink-3">Commercial</dt>
          <dd className="text-ink-2">{src.commercialUseStatus}</dd>
          {src.attributionRequirements && <dd className="col-span-2 text-[11px] text-ink-3 leading-relaxed">{src.attributionRequirements}</dd>}
        </dl>

        <div className="flex items-center gap-2 pl-7 lg:pl-0 lg:flex-col lg:items-end">
          <button type="button" onClick={() => onSyncSource(src.id)} disabled={isSyncing} className="btn-secondary h-8 hover:border-accent/50">
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-accent' : ''}`} aria-hidden="true" />
            {isSyncing ? 'Syncing…' : 'Sync now'}
          </button>
          {src.officialDocsUrl ? (
            <a href={src.officialDocsUrl} target="_blank" rel="noreferrer noopener" className="btn-ghost h-8 text-xs">
              Docs <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-[11px] text-ink-3 px-2">Internal catalog</span>
          )}
        </div>
      </li>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sources"
      subtitle="Where each signal comes from: licence, status and fetch on demand"
      icon={<Database className="w-4 h-4" />}
      width="max-w-5xl"
    >
      <div className="flex-1 min-h-0 overflow-y-auto scroll-thin p-4 sm:p-5 space-y-6">
        <section className="space-y-2">
          <h3 className="eyebrow">
            Live feeds <span className="text-ink-2 tabular-nums">{live.length}</span>
          </h3>
          <ul className="space-y-2">
            {sources.length === 0 &&
              [0, 1, 2].map((i) => <li key={i} className="h-28 rounded border border-line bg-raised/40 animate-pulse" aria-hidden="true" />)}
            {live.map((s, i) => renderRow(s, i))}
          </ul>
        </section>
        {samples.length > 0 && (
          <section className="space-y-2">
            <h3 className="eyebrow">
              Curated samples <span className="text-ink-2 tabular-nums">{samples.length}</span>
            </h3>
            <p className="text-xs text-ink-3">No live feed connected yet. Every record from these is marked simulated.</p>
            <ul className="space-y-2">{samples.map((s, i) => renderRow(s, live.length + i))}</ul>
          </section>
        )}
      </div>
    </Modal>
  );
};
