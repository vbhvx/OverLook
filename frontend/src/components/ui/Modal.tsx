// frontend/src/components/ui/Modal.tsx
// The one overlay panel: a dialog with a title, Escape to close, focus kept inside and returned on close.
import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  /** Tailwind max-width class for the panel. */
  width?: string;
  children: React.ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, subtitle, icon, width = 'max-w-4xl', children }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Callers pass inline closures; a ref keeps the effect from re-running (and moving focus) on every render.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-void/75 backdrop-blur-sm animate-fade-in"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${width} h-[92dvh] sm:h-auto sm:max-h-[86vh] flex flex-col overflow-hidden bg-surface border border-line rounded-t-lg sm:rounded-lg shadow-panel animate-scale-in`}
      >
        <header className="flex items-center gap-3 px-4 sm:px-5 h-16 shrink-0 border-b border-line">
          {icon && (
            <span className="grid place-items-center w-8 h-8 rounded-sm bg-accent/10 text-accent shrink-0" aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-xl font-semibold uppercase tracking-wide leading-none text-ink truncate">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-xs text-ink-3 truncate">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="btn-icon" aria-label="Close" data-autofocus>
            <X className="w-4 h-4" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
};
