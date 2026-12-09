// frontend/src/components/ErrorBoundary.tsx
import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render errors so one broken panel shows a recoverable message instead of a blank page. */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="min-h-[100dvh] w-full grid place-items-center bg-base p-6">
        <div className="card max-w-md p-6 space-y-3 shadow-panel">
          <h1 className="font-display text-2xl font-semibold uppercase tracking-wide text-ink">The workspace stopped rendering</h1>
          <p className="text-sm text-ink-2">
            A display error occurred. Your data is unaffected; reloading usually recovers.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Reload the workspace
          </button>
        </div>
      </div>
    );
  }
}
