// frontend/src/components/InvestigationModal.tsx
import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Network } from 'lucide-react';
import { InvestigationEvent, SignalEnvelope } from '../types';
import { CATEGORIES } from '../lib/categories';
import { Modal } from './ui/Modal';

const signalName = (sig: SignalEnvelope) =>
  sig.metadata.place ||
  sig.metadata.callsign ||
  sig.metadata.vesselName ||
  sig.metadata.stationName ||
  sig.metadata.facilityName ||
  sig.id;

const dot = (sig: SignalEnvelope) => CATEGORIES[sig.category]?.color ?? '#94a3b8';

interface InvestigationModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: InvestigationEvent[];
  onSelectSignal: (signal: SignalEnvelope) => void;
}

export const InvestigationModal: React.FC<InvestigationModalProps> = ({
  isOpen,
  onClose,
  events,
  onSelectSignal
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    events.length > 0 ? events[0].id : null
  );

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const inspect = (sig: SignalEnvelope) => {
    onSelectSignal(sig);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Correlations"
      subtitle="Signals recorded close together in space and time, grouped by rule"
      icon={<Network className="w-4 h-4" />}
    >
      <div className="flex-1 flex flex-col md:flex-row min-h-0 md:min-h-[460px]">
        {/* Cluster list */}
        <nav aria-label="Correlation clusters" className="md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-line bg-base/50 p-2 overflow-y-auto scroll-thin max-h-[32dvh] md:max-h-none">
          <p className="eyebrow px-2 pt-1 pb-2">
            Clusters <span className="text-ink-2 tabular-nums">{events.length}</span>
          </p>
          <ul className="space-y-1">
            {events.map((ev) => {
              const isSelected = ev.id === currentEvent?.id;
              return (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(ev.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className="row px-3 py-2.5"
                  >
                    <span className={`block text-[13px] font-medium leading-snug line-clamp-2 ${isSelected ? 'text-ink' : 'text-ink-2'}`}>{ev.title}</span>
                    <span className="mt-1 flex items-center justify-between text-[11px] text-ink-3">
                      <span className="tabular-nums">{ev.correlatedSignals.length + 1} signals</span>
                      <span className="capitalize">{ev.category.replace('_', ' ')}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Selected cluster */}
        {currentEvent ? (
          <div key={currentEvent.id} className="flex-1 min-h-0 overflow-y-auto scroll-thin p-4 sm:p-6 space-y-6 animate-fade-in">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag bg-warn/10 text-warn capitalize">{currentEvent.confidenceLevel.replace('_', ' ')}</span>
                <span className="text-xs text-ink-3">
                  Rule <span className="font-mono text-ink-2">{currentEvent.ruleName}</span>
                </span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink">{currentEvent.title}</h3>
              <p className="mt-2 text-sm text-ink-2 leading-relaxed max-w-prose">{currentEvent.evidenceSummary}</p>
            </div>

            <div className="flex gap-3 p-3 rounded-sm border border-warn/25 bg-warn/[0.06] text-xs">
              <AlertTriangle className="w-4 h-4 text-warn shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-ink-2 leading-relaxed">
                <span className="font-semibold text-ink">How to read this. </span>
                {currentEvent.disclaimer}
              </p>
            </div>

            {currentEvent.primarySignal && (
              <section className="space-y-2">
                <h4 className="module-title"><b>01</b> Anchor signal</h4>
                <button
                  type="button"
                  onClick={() => inspect(currentEvent.primarySignal!)}
                  className="group w-full text-left flex items-center gap-4 p-4 rounded border border-accent/30 bg-accent/[0.05] hover:border-accent/60 hover:shadow-glow transition-[border-color,box-shadow] duration-200"
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: dot(currentEvent.primarySignal) }} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-ink truncate">{signalName(currentEvent.primarySignal)}</span>
                      <span className="tag bg-raised text-ink-2 capitalize">{currentEvent.primarySignal.category}</span>
                    </span>
                    <span className="mt-1 block text-[11px] text-ink-3 font-mono truncate">
                      {currentEvent.primarySignal.latitude.toFixed(4)}°, {currentEvent.primarySignal.longitude.toFixed(4)}° · {currentEvent.primarySignal.sourceId}
                    </span>
                  </span>
                  <span className="hidden sm:flex items-center gap-1 text-xs font-medium text-accent">
                    Show on map <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
              </section>
            )}

            <section className="space-y-2">
              <h4 className="module-title">
                <b>02</b> Supporting signals <span className="text-ink-3 tabular-nums">{currentEvent.correlatedSignals.length}</span>
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {currentEvent.correlatedSignals.map((sig) => {
                  const relation = currentEvent.relations.find((r) => r.rightSignalId === sig.id);
                  return (
                    <li key={sig.id}>
                      <button type="button" onClick={() => inspect(sig)} className="row flex items-center gap-3 px-3 py-2.5">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dot(sig) }} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium text-ink truncate">{signalName(sig)}</span>
                          <span className="block text-[11px] text-ink-3 truncate">
                            <span className="capitalize">{sig.category}</span>
                            {relation?.distanceKm !== undefined && <span className="font-mono"> · {relation.distanceKm} km</span>}
                            <span className="font-mono"> · {sig.sourceId}</span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        ) : (
          <div className="flex-1 grid place-items-center p-10 text-sm text-ink-3">No correlations yet. They appear after the next sync.</div>
        )}
      </div>
    </Modal>
  );
};
