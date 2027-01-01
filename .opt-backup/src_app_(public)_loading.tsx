import React from 'react';

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-2 w-32 animate-pulse rounded-full bg-violet-500/40" />
      <div className="mt-6 h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-[var(--bg-muted)]" />
      <div className="mt-3 h-4 w-1/2 max-w-sm animate-pulse rounded-lg bg-[var(--bg-muted)]" />
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]"
          />
        ))}
      </div>
    </div>
  );
}