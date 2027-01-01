'use client';

import React from 'react';
import Link from 'next/link';
import { Code2, Mail, Phone, Lock } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { SiteSettings } from '@/types/database';

export function Footer({ settings }: { settings: SiteSettings }) {
  const { lang, t } = useLanguage();
  const description = lang === 'ar' ? settings.description_ar : settings.description_en;
  const social = settings.social_links || {};

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* نبذة الاستوديو */}
          <div className="space-y-4">
            <Link prefetch={true} href="/" className="flex items-center gap-2.5 font-bold text-lg">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white">
                <Code2 className="h-5 w-5" />
              </span>
              <span className="text-[var(--text-primary)]">{settings.studio_name}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          </div>

          {/* روابط سريعة */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-[var(--text-primary)]">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li>
                <Link prefetch={true} href="/" className="hover:text-violet-600 dark:hover:text-violet-400">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link prefetch={true} href="/projects" className="hover:text-violet-600 dark:hover:text-violet-400">
                  {t.nav.projects}
                </Link>
              </li>
              <li>
                <Link prefetch={true} href="/services" className="hover:text-violet-600 dark:hover:text-violet-400">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link prefetch={true} href="/contact" className="hover:text-violet-600 dark:hover:text-violet-400">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* معلومات التواصل */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-[var(--text-primary)]">
              {t.footer.contactInfo}
            </h3>
            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-violet-500" />
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-cyan-500" />
                  <span dir="ltr">{settings.phone}</span>
                </li>
              )}
            </ul>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-[var(--text-secondary)]">
              {social.github && (
                <a href={social.github} target="_blank" rel="noreferrer" className="hover:text-violet-500">
                  GitHub
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noreferrer" className="hover:text-violet-500">
                  LinkedIn
                </a>
              )}
              {social.x && (
                <a href={social.x} target="_blank" rel="noreferrer" className="hover:text-violet-500">
                  X
                </a>
              )}
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noreferrer" className="hover:text-violet-500">
                  Instagram
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-color)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {settings.studio_name}. {t.footer.rights}
          </span>
          <Link prefetch={true} href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-violet-500/40 hover:text-[var(--text-primary)]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Panel'}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}