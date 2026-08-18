// frontend/src/components/SignalDetailPanel.tsx
import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock, ExternalLink, X } from 'lucide-react';
import { SignalEnvelope, SignalRelation } from '../types';
import { fetchSignalDetail, isAbortError } from '../api/client';
import { describeError } from '../lib/errors';
import { formatDistanceToNow } from 'date-fns';
import { CATEGORIES } from '../lib/categories';

interface SignalDetailPanelProps {
  signal: SignalEnvelope | null;
  onClose: () => void;
  onSelectSignal: (signal: SignalEnvelope) => void;
}

export const SignalDetailPanel: React.FC<SignalDetailPanelProps> = ({
  signal,
  onClose,
  onSelectSignal
}) => {
  const [detailData, setDetailData] = useState<{
    signal: SignalEnvelope;
    correlatedRelations: SignalRelation[];
    correlatedSignals: SignalEnvelope[];
    provenance: Record<string, any>;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    // A new selection starts clean: the previous signal's detail must never show under this one.
    setDetailData(null);
    setLoadError(null);
    if (!signal) return;

    // Abort on re-selection so rapid clicks don't race each other.
    const controller = new AbortController();
    setLoading(true);

    fetchSignalDetail(signal.id, controller.signal)
      .then((data) => {
        setDetailData(data);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setLoadError(describeError(err, 'Loading nearby signals'));
        setLoading(false);
      });

    return () => controller.abort();
  }, [signal?.id]);

  // Escape closes the details, unless a dialog is open on top (Escape belongs to it then).
  useEffect(() => {
    if (!signal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"][aria-modal="true"]')) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [signal, onClose]);

  if (!signal) return null;

  const currentSig = detailData?.signal || signal;
  const observedDate = new Date(currentSig.observedAt);
  const timeAgo = formatDistanceToNow(observedDate, { addSuffix: true });
  const title =
    currentSig.metadata.place ||
    currentSig.metadata.callsign ||
    currentSig.metadata.vesselName ||
    currentSig.metadata.stationName ||
    currentSig.metadata.cameraName ||
    currentSig.metadata.facilityName ||
    currentSig.id;
  const color = CATEGORIES[currentSig.category]?.color ?? '#94a3b8';
  const attributes = Object.entries(currentSig.metadata).filter(
    ([, val]) => val !== null && val !== undefined && typeof val !== 'object'
  );
  const nearby = detailData?.correlatedSignals ?? [];

  return (
    <aside
      aria-label={`Signal details: ${title}`}
      className="panel fixed md:absolute inset-x-0 bottom-0 md:inset-x-auto md:bottom-auto md:top-4 md:right-4 z-40 md:z-20 w-full md:w-[380px] max-h-[75dvh] md:max-h-[calc(100%-13rem)] flex flex-col overflow-hidden rounded-b-none md:rounded-b animate-slide-in-up md:animate-slide-in-right select-text"
    >
      {/* Header */}
      <header className="px-4 pt-3.5 pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <span className="tag" style={{ backgroundColor: `${color}1f`, color }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
            <span className="capitalize">{currentSig.category}</span>
          </span>
          <span className="text-[11px] text-ink-3 font-mono truncate">{currentSig.signalType}</span>
          <span className="ml-auto flex items-center gap-1.5">
            <StatusTag status={currentSig.dataStatus} isSimulated={currentSig.isSimulated} />
            <button type="button" onClick={onClose} className="btn-icon w-8 h-8" aria-label="Close signal details">
              <X className="w-4 h-4" />
            </button>
          </span>
        </div>
        <h2 className="mt-2.5 font-display text-[22px] leading-tight font-semibold text-ink break-words">{title}</h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
          <Clock className="w-3.5 h-3.5 text-ink-3" aria-hidden="true" />
          Observed {timeAgo}
          <span className="font-mono text-ink-3">· {currentSig.observedAt.slice(11, 19)} UTC</span>
        </p>
      </header>

      <div className="p-4 space-y-5 overflow-y-auto scroll-thin text-xs">
        {/* 01 Source */}
        <section className="space-y-2">
          <h3 className="module-title"><b>01</b> Source</h3>
          <dl className="card divide-y divide-line">
            <Row label="Provider" value={<span className="font-mono">{currentSig.sourceId}</span>} />
            {currentSig.sourceRecordId && <Row label="Record ID" value={<span className="font-mono break-all">{currentSig.sourceRecordId}</span>} />}
            {currentSig.rawRecordHash && (
              <Row
                label="SHA-256"
                value={
                  <span className="font-mono text-ink-2" title={currentSig.rawRecordHash}>
                    {currentSig.rawRecordHash.slice(0, 16)}…
                  </span>
                }
              />
            )}
          </dl>
          {currentSig.sourceUrl && (
            <a
              href={currentSig.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 text-accent hover:text-accent-hi font-medium"
            >
              View the original record <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          {currentSig.source?.attribution && <p className="text-[11px] text-ink-3 leading-relaxed">{currentSig.source.attribution}</p>}
        </section>

        {/* 02 Position */}
        <section className="space-y-2">
          <h3 className="module-title"><b>02</b> Position · WGS84</h3>
          <dl className="grid grid-cols-2 gap-px rounded-sm overflow-hidden border border-line bg-line [&>*:last-child:nth-child(odd)]:col-span-2">
            <Cell label="Latitude" value={`${currentSig.latitude.toFixed(5)}°`} />
            <Cell label="Longitude" value={`${currentSig.longitude.toFixed(5)}°`} />
            {currentSig.altitudeM !== undefined && currentSig.altitudeM !== null && (
              <Cell label="Altitude / depth" value={`${currentSig.altitudeM.toFixed(0)} m`} />
            )}
            <Cell label="Geometry" value={currentSig.geometry.type} />
          </dl>
        </section>

        {/* 03 Attributes */}
        {attributes.length > 0 && (
          <section className="space-y-2">
            <h3 className="module-title"><b>03</b> Attributes</h3>
            <dl className="card divide-y divide-line">
              {attributes.map(([key, val]) => (
                <Row key={key} label={key} value={<span className="font-mono">{String(val)}</span>} />
              ))}
            </dl>
          </section>
        )}

        {/* 04 Nearby */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="module-title">
              <b>04</b> Nearby signals
              <span className="tag bg-warn/10 text-warn tabular-nums">{nearby.length}</span>
            </h3>
            <span className="text-[11px] text-ink-3">within 60 km</span>
          </div>
          <p className="text-[11px] text-ink-3">Close in space and time. Proximity is not causation.</p>

          {loading ? (
            <div className="space-y-1.5" aria-busy="true" aria-label="Loading nearby signals">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 rounded-sm bg-raised/60 animate-pulse" />
              ))}
            </div>
          ) : loadError ? (
            <div role="alert" className="p-3 rounded-sm border border-danger/30 bg-danger/10 text-danger text-center">
              {loadError}
            </div>
          ) : nearby.length > 0 ? (
            <ul className="space-y-1.5">
              {nearby.map((nb) => {
                const relation = detailData!.correlatedRelations.find((r) => r.rightSignalId === nb.id);
                const nbColor = CATEGORIES[nb.category]?.color ?? '#94a3b8';
                return (
                  <li key={nb.id}>
                    <button type="button" onClick={() => onSelectSignal(nb)} className="row group flex items-center gap-3 px-3 py-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: nbColor }} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium text-ink truncate">
                          {nb.metadata.place || nb.metadata.callsign || nb.metadata.vesselName || nb.metadata.facilityName || nb.id}
                        </span>
                        <span className="block text-[11px] text-ink-3 font-mono">
                          <span className="capitalize font-sans">{nb.category}</span>
                          {relation?.distanceKm !== undefined && <> · {relation.distanceKm} km</>}
                          {relation?.timeDeltaSeconds !== undefined && <> · Δt {Math.round(relation.timeDeltaSeconds / 60)}m</>}
                        </span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="p-3 rounded-sm border border-dashed border-line text-ink-3 text-center">
              No other public signals were recorded close to this one.
            </p>
          )}
        </section>
      </div>
    </aside>
  );
};

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 px-3 py-2">
    <dt className="text-ink-3 shrink-0">{label}</dt>
    <dd className="text-ink text-right min-w-0">{value}</dd>
  </div>
);

const Cell: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-base px-3 py-2">
    <dt className="text-[11px] text-ink-3">{label}</dt>
    <dd className="font-mono text-[13px] text-ink tabular-nums">{value}</dd>
  </div>
);

const StatusTag: React.FC<{ status: string; isSimulated: boolean }> = ({ status, isSimulated }) => {
  if (isSimulated) return <span className="tag bg-sim/10 text-sim">Simulated</span>;
  switch (status) {
    case 'actual':
      return (
        <span className="tag bg-ok/10 text-ok">
          <span className="w-1.5 h-1.5 rounded-full bg-ok animate-pulse" aria-hidden="true" />
          Live
        </span>
      );
    case 'forecast':
      return <span className="tag bg-info/10 text-info">Forecast</span>;
    case 'stale':
      return <span className="tag bg-warn/10 text-warn">Stale</span>;
    default:
      return <span className="tag bg-raised text-ink-2 capitalize">{status}</span>;
  }
};
