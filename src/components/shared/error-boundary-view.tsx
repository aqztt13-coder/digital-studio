'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home, LayoutDashboard } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';

export function ErrorBoundaryView({
  reset,
  isAdmin = false,
}: {
  reset: () => void;
  isAdmin?: boolean;
}) {
  const { lang } = useLanguage();

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 ring-1 ring-rose-500/25">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <h1 className="mt-5 text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl">
          {lang === 'ar'
            ? 'حدث خطأ غير متوقع أثناء تحميل الصفحة'
            : 'Something went wrong while loading this page'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {lang === 'ar'
            ? 'قد يكون السبب انقطاعاً مؤقتاً في الاتصال. يمكنك إعادة المحاولة الآن أو العودة للصفحة الرئيسية.'
            : 'This may be caused by a temporary connection issue. You can try again now or return home.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 hover:from-violet-700 hover:to-violet-600"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{lang === 'ar' ? 'إعادة المحاولة' : 'Try Again'}</span>
          </button>

          <Link
            href={isAdmin ? '/admin' : '/'}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
          >
            {isAdmin ? (
              <>
                <LayoutDashboard className="h-4 w-4" />
                <span>{lang === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</span>
              </>
            ) : (
              <>
                <Home className="h-4 w-4" />
                <span>{lang === 'ar' ? 'الصفحة الرئيسية' : 'Home Page'}</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}