'use client';

import React from 'react';
import Link from 'next/link';
import {
  FolderKanban,
  CheckCircle2,
  EyeOff,
  Star,
  Briefcase,
  Sparkles,
  Mail,
  MailWarning,
  Plus,
  Settings,
  ArrowUpLeft,
  ArrowUpRight,
  Inbox,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { DashboardStats } from '@/lib/data/admin';
import type { Project, ContactMessage } from '@/types/database';

interface Props {
  stats: DashboardStats;
  recentProjects: Pick<Project, 'id' | 'title_ar' | 'title_en' | 'slug' | 'is_published' | 'is_featured' | 'created_at'>[];
  recentMessages: Pick<ContactMessage, 'id' | 'full_name' | 'subject' | 'status' | 'is_read' | 'created_at'>[];
}

export function DashboardOverviewClient({
  stats,
  recentProjects,
  recentMessages,
}: Props) {
  const { lang, t } = useLanguage();
  const ArrowCorner = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const publishRate =
    stats.totalProjects > 0
      ? Math.round((stats.publishedProjects / stats.totalProjects) * 100)
      : 0;

  const statCards = [
    {
      label: t.admin.totalProjects,
      value: stats.totalProjects,
      icon: FolderKanban,
      accent: 'from-violet-500/20 to-transparent',
      iconStyle: 'text-violet-500 bg-violet-500/10 ring-1 ring-violet-500/20',
      href: '/admin/projects',
    },
    {
      label: t.admin.publishedProjects,
      value: stats.publishedProjects,
      sub: `${publishRate}%`,
      icon: CheckCircle2,
      accent: 'from-emerald-500/20 to-transparent',
      iconStyle: 'text-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/20',
      href: '/admin/projects',
    },
    {
      label: t.admin.unpublishedProjects,
      value: stats.unpublishedProjects,
      icon: EyeOff,
      accent: 'from-amber-500/20 to-transparent',
      iconStyle: 'text-amber-500 bg-amber-500/10 ring-1 ring-amber-500/20',
      href: '/admin/projects',
    },
    {
      label: t.admin.featuredProjects,
      value: stats.featuredProjects,
      icon: Star,
      accent: 'from-cyan-500/20 to-transparent',
      iconStyle: 'text-cyan-500 bg-cyan-500/10 ring-1 ring-cyan-500/20',
      href: '/admin/projects',
    },
    {
      label: t.admin.totalServices,
      value: stats.totalServices,
      icon: Briefcase,
      accent: 'from-indigo-500/20 to-transparent',
      iconStyle: 'text-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/20',
      href: '/admin/services',
    },
    {
      label: t.admin.activeServices,
      value: stats.activeServices,
      icon: Sparkles,
      accent: 'from-teal-500/20 to-transparent',
      iconStyle: 'text-teal-500 bg-teal-500/10 ring-1 ring-teal-500/20',
      href: '/admin/services',
    },
    {
      label: t.admin.totalMessages,
      value: stats.totalMessages,
      icon: Mail,
      accent: 'from-blue-500/20 to-transparent',
      iconStyle: 'text-blue-500 bg-blue-500/10 ring-1 ring-blue-500/20',
      href: '/admin/messages',
    },
    {
      label: t.admin.unreadMessages,
      value: stats.unreadMessages,
      icon: MailWarning,
      accent: 'from-rose-500/20 to-transparent',
      iconStyle: 'text-rose-500 bg-rose-500/10 ring-1 ring-rose-500/20',
      href: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-8">
      {/* شريط الترحيب والإجراءات السريعة */}
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(124,58,237,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(6,182,212,0.08),_transparent_50%)]"
        />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {lang === 'ar' ? 'مرحباً بك في مركز التحكم' : 'Welcome to Control Center'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {lang === 'ar'
                ? 'تابع أداء الاستوديو، أدر مشاريعك وخدماتك، واستجب لاستفسارات العملاء.'
                : 'Monitor studio metrics, manage projects & services, and respond to inquiries.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 transition-all hover:from-violet-700 hover:to-violet-600"
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'ar' ? 'مشروع جديد' : 'New Project'}</span>
            </Link>
            <Link
              href="/admin/services"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-violet-500/40 hover:bg-[var(--bg-muted)]"
            >
              <Plus className="h-4 w-4 text-cyan-500" />
              <span>{lang === 'ar' ? 'خدمة جديدة' : 'New Service'}</span>
            </Link>
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-violet-500/40 hover:bg-[var(--bg-muted)]"
            >
              <Settings className="h-4 w-4 text-[var(--text-secondary)]" />
              <span>{t.admin.settings}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* شبكة بطاقات الإحصائيات الـ 8 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 transition-all hover:-translate-y-0.5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-black/5"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent}`}
              />
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {card.label}
                  </span>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                      {card.value}
                    </span>
                    {card.sub && (
                      <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        {card.sub}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${card.iconStyle}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* قسم أحدث الرسائل وأحدث المشاريع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* أحدث الرسائل */}
        <section className="flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                <Mail className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'ar' ? 'أحدث الرسائل والاستفسارات' : 'Recent Messages'}
              </h2>
            </div>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
            >
              <span>{lang === 'ar' ? 'عرض الكل' : 'View All'}</span>
              <ArrowCorner className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <Inbox className="h-9 w-9 text-[var(--text-secondary)] opacity-40" />
              <p className="mt-3 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ar' ? 'لا توجد رسائل واردة حتى الآن.' : 'No incoming messages yet.'}
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border-color)]">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {!msg.is_read && (
                        <span className="me-2 inline-block h-2 w-2 rounded-full bg-violet-500" />
                      )}
                      {msg.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {msg.full_name}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                    {msg.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* أحدث المشاريع */}
        <section className="flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500">
                <FolderKanban className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'ar' ? 'أحدث المشاريع' : 'Recent Projects'}
              </h2>
            </div>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
            >
              <span>{lang === 'ar' ? 'إدارة المشاريع' : 'Manage'}</span>
              <ArrowCorner className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <FolderKanban className="h-9 w-9 text-[var(--text-secondary)] opacity-40" />
              <p className="mt-3 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ar' ? 'لم يتم إضافة أي مشاريع بعد.' : 'No projects added yet.'}
              </p>
              <Link
                href="/admin/projects"
                className="mt-4 inline-flex items-center gap-1 rounded-lg bg-violet-600/10 px-3 py-1.5 text-xs font-semibold text-violet-600 hover:bg-violet-600/20 dark:text-violet-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'أضف أول مشروع' : 'Add First Project'}</span>
              </Link>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border-color)]">
              {recentProjects.map((proj) => (
                <li key={proj.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {lang === 'ar' ? proj.title_ar : proj.title_en}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      /{proj.slug}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      proj.is_published
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {proj.is_published
                      ? lang === 'ar'
                        ? 'منشور'
                        : 'Published'
                      : lang === 'ar'
                      ? 'مسودة'
                      : 'Draft'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}