'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Code2,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { SiteSettings } from '@/types/database';

export function AdminLoginClient({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const { lang, t, toggleLang } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const description = lang === 'ar' ? settings.description_ar : settings.description_en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || (lang === 'ar' ? 'فشل تسجيل الدخول.' : 'Sign in failed.'));
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError(
        lang === 'ar'
          ? 'تعذر الاتصال بالخادم. يرجى المحاولة مجدداً.'
          : 'Connection error. Please try again.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen bg-[var(--bg-primary)]">
      {/* شريط أدوات علوي عائم */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 sm:p-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md transition-colors hover:bg-[var(--bg-muted)]"
        >
          <BackIcon className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'العودة للموقع' : 'Back to Site'}</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/80 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] backdrop-blur-md hover:text-[var(--text-primary)]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] backdrop-blur-md hover:text-[var(--text-primary)]"
            aria-label="Toggle theme"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* الجانب التعريفي بالشعار (يظهر على الشاشات الكبيرة) */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-e border-[var(--border-color)] bg-[#0b1020] p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(124,58,237,0.35),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(6,182,212,0.25),_transparent_50%)]"
        />

        <div className="relative z-10 mt-12">
          <div className="flex items-center gap-3.5">
            {settings.logo_url ? (
              <StudioImage
                src={settings.logo_url}
                alt={settings.studio_name}
                className="h-12 w-12 rounded-2xl border border-white/15 bg-white/5 object-contain p-1.5"
              />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-lg shadow-violet-600/30">
                <Code2 className="h-6 w-6 text-white" />
              </span>
            )}
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{settings.studio_name}</h2>
              <p className="text-xs text-slate-400">Admin Control Center</p>
            </div>
          </div>

          <div className="mt-14 max-w-md space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-200">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'بوابة الإدارة الآمنة' : 'Secure Management Portal'}
            </span>
            <h1 className="text-3xl font-extrabold leading-snug">
              {lang === 'ar'
                ? 'تحكم كامل بمشاريعك، خدماتك، واستفسارات عملائك من مكان واحد.'
                : 'Full control over your projects, services, and client inquiries in one place.'}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">{description}</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-400" />
          <p className="text-xs text-slate-300">
            {lang === 'ar'
              ? 'الوصول محمي بتحقق السيرفر وسياسات أمان قاعدة البيانات (RLS).'
              : 'Protected with server-side authentication and Row Level Security (RLS).'}
          </p>
        </div>
      </div>

      {/* جانب نموذج تسجيل الدخول */}
      <div className="flex flex-1 items-center justify-center px-4 py-20 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 shadow-2xl shadow-black/5">
          {/* الشعار في الهواتف */}
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/25">
              {settings.logo_url ? (
                <StudioImage
                  src={settings.logo_url}
                  alt={settings.studio_name}
                  className="h-10 w-10 rounded-xl object-contain"
                />
              ) : (
                <Code2 className="h-7 w-7" />
              )}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-[var(--text-primary)]">
              {t.admin.loginTitle}
            </h1>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              {settings.studio_name} — {lang === 'ar' ? 'لوحة التحكم' : 'Control Panel'}
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-medium leading-relaxed text-rose-600 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                {t.admin.email}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)] start-3.5" />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] py-3 ps-10 pe-4 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-violet-500"
                  placeholder="admin@digitalstudio.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                {t.admin.password}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)] start-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] py-3 ps-10 pe-11 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-violet-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] end-3.5"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition-all hover:from-violet-700 hover:to-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? t.admin.loggingIn : t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}