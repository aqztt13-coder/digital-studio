'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React from 'react';
import Link from 'next/link';
import { Code2, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { Service } from '@/types/database';

export function ServicesClient({ services }: { services: Service[] }) {
  const { lang, t } = useLanguage();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          {t.sections.servicesTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t.sections.servicesSubtitle}
        </p>
      </div>

      {services.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] p-14 text-center">
          <Code2 className="mx-auto h-11 w-11 text-[var(--text-secondary)] opacity-60" />
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            {lang === 'ar'
              ? 'لا توجد خدمات مفعلة حالياً.'
              : 'No active services available right now.'}
          </p>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {services.map((service) => {
            const name = lang === 'ar' ? service.name_ar : service.name_en;
            const shortDesc =
              lang === 'ar' ? service.short_description_ar : service.short_description_en;
            const detailedDesc =
              lang === 'ar'
                ? service.detailed_description_ar
                : service.detailed_description_en;
            const features = lang === 'ar' ? service.features_ar : service.features_en;

            return (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-7 transition-all hover:border-violet-500/40 hover:shadow-md"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/15 to-cyan-500/15 text-violet-600 dark:text-cyan-400">
                    {service.icon_or_image && service.icon_or_image.startsWith('http') ? (
                      <StudioImage
                        src={service.icon_or_image}
                        alt={name}
                        className="h-7 w-7 rounded object-contain"
                      />
                    ) : (
                      <Code2 className="h-6 w-6" />
                    )}
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-[var(--text-primary)]">
                    {name}
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">
                    {shortDesc}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {detailedDesc}
                  </p>

                  {features.length > 0 && (
                    <ul className="mt-5 space-y-2.5 border-t border-[var(--border-color)] pt-5">
                      {features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-7 pt-4">
                  <Link
                    href={`/contact?service=${service.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
                  >
                    <span>{t.sections.requestQuote}</span>
                    <ArrowIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}