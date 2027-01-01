'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  Code2,
  ExternalLink,
  PanelRightClose,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/components/providers/app-providers';

export function AdminShell({
  children,
  initialCollapsed = false,
}: {
  children: React.ReactNode;
  initialCollapsed?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t, toggleLang } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [loggingOut, setLoggingOut] = useState(false);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      document.cookie = `ds_sidebar_collapsed=${next}; path=/; max-age=31536000; SameSite=Lax`;
      return next;
    });
  };

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/admin', label: t.admin.dashboard, icon: LayoutDashboard, exact: true },
    { href: '/admin/projects', label: t.admin.projects, icon: FolderKanban },
    { href: '/admin/services', label: t.admin.services, icon: Briefcase },
    { href: '/admin/messages', label: t.admin.messages, icon: Mail },
    { href: '/admin/settings', label: t.admin.settings, icon: Settings },
  ];

  const activeNav =
    navItems.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    ) || navItems[0];

  const CollapseIcon =
    lang === 'ar'
      ? collapsed
        ? PanelRightOpen
        : PanelRightClose
      : collapsed
      ? PanelLeftOpen
      : PanelLeftClose;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex flex-col border-e border-[var(--border-color)] bg-[var(--bg-secondary)] transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          collapsed ? 'w-[74px]' : 'w-[232px]'
        } ${
          sidebarOpen
            ? 'translate-x-0'
            : lang === 'ar'
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-[var(--border-color)] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            href="/admin"
            className="flex items-center gap-2.5 overflow-hidden font-bold"
            title="Digital Studio"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-600/20">
              <Code2 className="h-4.5 w-4.5" />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                  Digital Studio
                </p>
                <p className="truncate text-[10px] font-medium text-[var(--text-secondary)]">
                  {lang === 'ar' ? 'لوحة الإدارة' : 'Admin Panel'}
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setSidebarOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`group relative flex items-center rounded-xl transition-colors ${
                  collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-violet-500 text-white shadow-md shadow-violet-600/20'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && (
                  <span className="truncate text-xs font-semibold">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-[var(--border-color)] p-3">
          <button
            type="button"
            onClick={toggleCollapse}
            title={collapsed ? (lang === 'ar' ? 'توسيع القائمة' : 'Expand') : undefined}
            className={`hidden w-full items-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] lg:flex ${
              collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'
            }`}
          >
            <CollapseIcon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && (
              <span className="text-xs font-medium">
                {lang === 'ar' ? 'طي القائمة' : 'Collapse'}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed ? t.admin.logout : undefined}
            className={`flex w-full items-center rounded-xl text-rose-600 transition-colors hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400 ${
              collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="text-xs font-semibold">{t.admin.logout}</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <span className="hidden h-2 w-2 rounded-full bg-emerald-500 sm:inline-block" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {activeNav.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-violet-500/40 hover:text-[var(--text-primary)]"
            >
              <span>{lang === 'ar' ? 'معاينة الموقع' : 'Live Site'}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              aria-label="Toggle theme"
            >
              {mounted && resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}