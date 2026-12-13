import { Component, type ReactNode } from 'react';
import { Button } from './Button';
import { EmptyState } from './States';

/**
 * Catches a part of the app that could not be downloaded or drawn, so the visitor sees what
 * happened instead of a blank screen. Reloading fetches the current files.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="px-4 py-12">
        <EmptyState
          title="This page did not load"
          body="Check your connection, then reload."
          action={
            <Button size="sm" onClick={() => window.location.reload()}>
              Reload
            </Button>
          }
        />
      </div>
    );
  }
}
