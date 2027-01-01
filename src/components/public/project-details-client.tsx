'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { Project } from '@/types/database';

export function ProjectDetailsClient({
  project,
  relatedProjects,
}: {
  project: Project;
  relatedProjects: Project[];
}) {
  const { lang, t } = useLanguage();
  const [activeImage, setActiveImage] = useState(project.cover_image);

  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;
  const title = lang === 'ar' ? project.title_ar : project.title_en;
  const category = lang === 'ar' ? project.category_ar : project.category_en;
  const shortDesc =
    lang === 'ar' ? project.short_description_ar : project.short_description_en;
  const detailedDesc =
    lang === 'ar' ? project.detailed_description_ar : project.detailed_description_en;
  const problem = lang === 'ar' ? project.problem_ar : project.problem_en;
  const solution = lang === 'ar' ? project.solution_ar : project.solution_en;
  const features = lang === 'ar' ? project.features_ar : project.features_en;

  const allImages = [project.cover_image, ...(project.gallery_images || [])].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-violet-600 dark:hover:text-violet-400"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t.nav.projects}</span>
      </Link>

      {/* الرأس */}
      <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-block rounded-md bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
            {category}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-[var(--text-secondary)]">
            {shortDesc}
          </p>
        </div>

        {project.live_url && (
          <a
            href={project.live_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
          >
            <span>{t.projects.liveDemo}</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>

      {/* الصورة الرئيسية ومعرض الصور */}
      <div className="mt-8 space-y-4">
        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-muted)]">
          <StudioImage
            src={activeImage}
            alt={title}
            className="h-full w-full object-cover"
          />
        </div>

        {allImages.length > 1 && (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
            {allImages.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImage(img)}
                className={`aspect-video overflow-hidden rounded-lg border-2 transition-all ${
                  activeImage === img
                    ? 'border-violet-600'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <StudioImage src={img} alt={`${title} ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* التفاصيل والمشكلة والحل */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {lang === 'ar' ? 'نظرة تفصيلية' : 'Project Overview'}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--text-secondary)]">
              {detailedDesc}
            </p>
          </section>

          {problem && (
            <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {t.projects.problem}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--text-secondary)]">
                {problem}
              </p>
            </section>
          )}

          {solution && (
            <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {t.projects.solution}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--text-secondary)]">
                {solution}
              </p>
            </section>
          )}
        </div>

        {/* العمود الجانبي: التقنيات والمميزات */}
        <aside className="space-y-6">
          {project.technologies.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t.projects.technologies}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {features.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t.projects.features}
              </h3>
              <ul className="mt-4 space-y-3">
                {features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl bg-gradient-to-br from-violet-700 to-cyan-600 p-6 text-white">
            <h3 className="text-base font-bold">
              {lang === 'ar' ? 'هل تريد مشروعاً مشابهاً؟' : 'Want a similar solution?'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/90">
              {lang === 'ar'
                ? 'تواصل معنا لمناقشة متطلباتك وتقديم عرض مخصص.'
                : 'Get in touch to discuss your requirements and request a custom proposal.'}
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-block rounded-lg bg-white px-4 py-2 text-xs font-bold text-violet-700"
            >
              {t.nav.contact}
            </Link>
          </div>
        </aside>
      </div>

      {/* مشاريع ذات صلة */}
      {relatedProjects.length > 0 && (
        <section className="mt-16 border-t border-[var(--border-color)] pt-12">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {t.projects.related}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedProjects.map((rel) => (
              <Link
                key={rel.id}
                href={`/projects/${rel.slug}`}
                className="group overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-all hover:border-violet-500/40"
              >
                <div className="aspect-video w-full overflow-hidden bg-[var(--bg-muted)]">
                  <StudioImage
                    src={rel.cover_image}
                    alt={lang === 'ar' ? rel.title_ar : rel.title_en}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-[var(--text-primary)] group-hover:text-violet-600">
                    {lang === 'ar' ? rel.title_ar : rel.title_en}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {lang === 'ar' ? rel.short_description_ar : rel.short_description_en}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}