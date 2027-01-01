'use client';

import React from 'react';
import Link from 'next/link';
import { FileQuestion, Home, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';

export function NotFoundView() {
  const { lang } = useLanguage();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-500/20 text-violet-500 ring-1 ring-violet-500/20">
          <FileQuestion className="h-8 w-8" />
        </div>

        <p className="mt-5 text-xs font-extrabold tracking-widest text-violet-500 uppercase">
          404 — NOT FOUND
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {lang === 'ar'
            ? 'عذراً، الرابط الذي تحاول الوصول إليه غير متوفر أو تم نقله إلى مسار آخر.'
            : 'Sorry, the page you are looking for does not exist or has been moved.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 transition-all hover:from-violet-700 hover:to-violet-600"
          >
            <Home className="h-4 w-4" />
            <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </Link>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
          >
            <span>{lang === 'ar' ? 'تصفح المشاريع' : 'Browse Projects'}</span>
            <ArrowIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}