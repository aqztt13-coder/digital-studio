'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Cpu,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  FolderGit2,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { Project, Service, SiteSettings } from '@/types/database';

interface HomeContentProps {
  settings: SiteSettings;
  featuredProjects: Project[];
  services: Service[];
}

export function HomeContent({
  settings,
  featuredProjects,
  services,
}: HomeContentProps) {
  const { lang, t } = useLanguage();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const whyUsItems =
    lang === 'ar'
      ? [
          {
            icon: ShieldCheck,
            title: 'جودة وأمان عالي',
            desc: 'بنية برمجية نظيفة، حماية متكاملة للبيانات، واختبارات دقيقة قبل التسليم.',
          },
          {
            icon: Layers,
            title: 'تصميم يركز على المستخدم',
            desc: 'واجهات عصرية متجاوبة وسهلة الاستخدام على جميع الشاشات والأجهزة.',
          },
          {
            icon: Cpu,
            title: 'حلول قابلة للتوسع',
            desc: 'أنظمة مرنة تنمو مع توسع أعمالك دون الحاجة لإعادة البناء من الصفر.',
          },
          {
            icon: MessageSquare,
            title: 'تواصل واضح ومستمر',
            desc: 'متابعة شفافة لمراحل التطوير والتزام دقيق بالمتطلبات والمواعيد.',
          },
        ]
      : [
          {
            icon: ShieldCheck,
            title: 'Quality & Security First',
            desc: 'Clean architecture, strong data protection, and thorough testing before delivery.',
          },
          {
            icon: Layers,
            title: 'User-Focused Design',
            desc: 'Modern, responsive interfaces engineered for clarity across every device.',
          },
          {
            icon: Cpu,
            title: 'Scalable Solutions',
            desc: 'Maintainable systems built to grow smoothly alongside your business.',
          },
          {
            icon: MessageSquare,
            title: 'Clear Communication',
            desc: 'Transparent milestones, direct collaboration, and reliable delivery.',
          },
        ];

  return (
    <div className="overflow-hidden">
      {/* 1. Hero Section */}
      <section className="relative border-b border-[var(--border-color)] py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(6,182,212,0.12),_transparent_50%)]"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t.hero.badge}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl leading-tight">
              {t.hero.title}
            </h1>

            <p className="mt-6 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {lang === 'ar' ? settings.description_ar : settings.description_en}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition-all hover:bg-violet-700"
              >
                <span>{t.hero.ctaProjects}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <span>{t.hero.ctaContact}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Projects */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {t.sections.featuredProjects}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                {t.sections.featuredSubtitle}
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:underline dark:text-violet-400"
            >
              <span>{t.sections.viewAllProjects}</span>
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>

          {featuredProjects.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] p-12 text-center">
              <FolderGit2 className="mx-auto h-10 w-10 text-[var(--text-secondary)] opacity-60" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {lang === 'ar'
                  ? 'لم يتم إضافة مشاريع مميزة بعد. يمكنك إضافتها ونشرها من لوحة التحكم.'
                  : 'No featured projects published yet. Add and feature projects from the admin dashboard.'}
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project) => (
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
                    <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)] group-hover:text-violet-600 dark:group-hover:text-violet-400">
                      {lang === 'ar' ? project.title_ar : project.title_en}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                      {lang === 'ar'
                        ? project.short_description_ar
                        : project.short_description_en}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[var(--border-color)] bg-[var(--bg-muted)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Services Overview (بدون أسعار نهائياً) */}
      <section className="border-y border-[var(--border-color)] bg-[var(--bg-secondary)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {t.sections.servicesTitle}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {t.sections.servicesSubtitle}
            </p>
          </div>

          {services.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] p-10 text-center">
              <Code2 className="mx-auto h-10 w-10 text-[var(--text-secondary)] opacity-60" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {lang === 'ar'
                  ? 'يمكنك إضافة خدمات الاستوديو وإدارتها من لوحة التحكم.'
                  : 'Add and manage your studio services from the admin dashboard.'}
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 transition-all hover:border-cyan-500/40"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/15 to-cyan-500/15 text-violet-600 dark:text-cyan-400">
                      <Code2 className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
                      {lang === 'ar' ? service.name_ar : service.name_en}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {lang === 'ar'
                        ? service.short_description_ar
                        : service.short_description_en}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Link
                      href={`/contact?service=${service.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:underline dark:text-violet-400"
                    >
                      <span>{t.sections.requestQuote}</span>
                      <ArrowIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {t.sections.whyUsTitle}
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyUsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/10 text-violet-600 dark:text-violet-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Contact CTA */}
      <section className="pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-cyan-600 p-8 text-center text-white shadow-xl sm:p-12">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              {t.sections.contactCtaTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              {t.sections.contactCtaDesc}
            </p>
            <div className="mt-8">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-violet-700 shadow-sm transition-transform hover:scale-[1.02]"
              >
                <span>{t.sections.contactCtaBtn}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}