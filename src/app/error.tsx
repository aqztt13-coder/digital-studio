'use client';

import React from 'react';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorBoundaryView reset={reset} />;
}