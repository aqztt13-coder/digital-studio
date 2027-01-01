import React from 'react';

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6 p-1">
      <div className="flex items-center justify-between">
        <div className="h-7 w-48 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
        <div className="h-9 w-28 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]" />
        <div className="h-64 animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]" />
      </div>
    </div>
  );
}