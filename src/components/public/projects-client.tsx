'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, FolderGit2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { Project } from '@/types/database';

const PAGE_SIZE = 9;

export function ProjectsClient({ projects }: { projects: Project[] }) {
  const { lang, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) => {
      const key = p.category_en.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, lang === 'ar' ? p.category_ar : p.category_en);
      }
    });
    return Array.from(map.entries());
  }, [projects, lang]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const catMatch =
        selectedCategory === 'ALL' ||
        p.category_en.trim().toLowerCase() === selectedCategory;
      const textMatch =
        !q ||
        p.title_ar.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.technologies.some((tech) => tech.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [projects, search, selectedCategory]);

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* العنوان */}
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          {t.nav.projects}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t.sections.featuredSubtitle}
        </p>
      </div>

      {/* شريط البحث والتصنيفات */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)] start-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={t.projects.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 ps-10 pe-4 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-violet-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              selectedCategory === 'ALL'
                ? 'bg-violet-600 text-white'
                : 'border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            {t.projects.allCategories}
          </button>
          {categories.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSelectedCategory(key);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === key
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* الشبكة أو الحالة الفارغة */}
      {visibleProjects.length === 0 ? (
        <div className="mt-14 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] p-14 text-center">
          <FolderGit2 className="mx-auto h-11 w-11 text-[var(--text-secondary)] opacity-60" />
          <p className="mt-4 text-sm text-[var(--text-secondary)]">{t.projects.empty}</p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] transition-all hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-lg"
              >
                <div className="aspect-video w-full overflow-hidden bg-[var(--bg-muted)]">
                  <StudioImage
                    src={project.cover_image}
                    alt={lang === 'ar' ? project.title_ar : project.title_en}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="w-fit rounded-md bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
                    {lang === 'ar' ? project.category_ar : project.category_en}
                  </span>
                  <h2 className="mt-3 text-lg font-bold text-[var(--text-primary)] group-hover:text-violet-600 dark:group-hover:text-violet-400">
                    {lang === 'ar' ? project.title_ar : project.title_en}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {lang === 'ar'
                      ? project.short_description_ar
                      : project.short_description_en}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[var(--border-color)] bg-[var(--bg-muted)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center gap-1 pt-5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                    <span>{t.projects.viewDetails}</span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                {lang === 'ar' ? 'عرض المزيد من المشاريع' : 'Load More Projects'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}