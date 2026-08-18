// frontend/src/components/NoticeStack.tsx
import React from 'react';
import { AlertTriangle, Info, X } from 'lucide-react';
import type { Notice } from '../hooks/useNotices';

interface NoticeStackProps {
  notices: Notice[];
  onDismiss: (id: number) => void;
}

export const NoticeStack: React.FC<NoticeStackProps> = ({ notices, onDismiss }) => {
  if (notices.length === 0) return null;
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col gap-2 w-[min(92vw,440px)]" aria-live="polite">
      {notices.map((n) => (
        <div
          key={n.id}
          role={n.tone === 'error' ? 'alert' : 'status'}
          className={`panel flex items-start gap-2.5 px-3 py-2.5 text-xs text-ink animate-scale-in ${
            n.tone === 'error' ? 'border-danger/40' : ''
          }`}
        >
          {n.tone === 'error' ? (
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          )}
          <span className="flex-1 leading-relaxed">{n.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(n.id)}
            aria-label="Dismiss message"
            className="shrink-0 -m-1 p-1 rounded-sm text-ink-3 hover:text-ink hover:bg-raised"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
