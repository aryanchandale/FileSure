import type { ReactNode } from 'react';
import { Navigation } from './Navigation';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-30 focus:bg-surface focus:p-2">
        Skip to content
      </a>
      <Navigation />
      <main id="main" className="mx-auto max-w-5xl px-4 sm:px-6">
        {children}
      </main>
      <footer className="mx-auto max-w-5xl border-t border-line px-4 py-6 text-xs text-muted sm:px-6">
        Based only on the supplied filings. Not financial or legal advice.
      </footer>
    </div>
  );
}
