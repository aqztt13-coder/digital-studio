import React from 'react';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import { AppProviders } from '@/components/providers/app-providers';
import type { SupportedLang } from '@/types/database';
import './globals.css';

const cairo = localFont({
  src: [
    { path: '../fonts/cairo-0.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/cairo-1.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/cairo-2.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/cairo-3.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/cairo-4.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/cairo-5.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/cairo-6.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/cairo-7.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/cairo-8.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/cairo-9.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/cairo-10.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/cairo-11.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/cairo-12.woff2', weight: '800', style: 'normal' },
    { path: '../fonts/cairo-13.woff2', weight: '800', style: 'normal' },
    { path: '../fonts/cairo-14.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-cairo',
  display: 'swap',
});

const jakarta = localFont({
  src: [
    { path: '../fonts/jakarta-0.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jakarta-1.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jakarta-2.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jakarta-3.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/jakarta-4.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jakarta-5.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jakarta-6.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jakarta-7.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jakarta-8.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/jakarta-9.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/jakarta-10.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/jakarta-11.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/jakarta-12.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/jakarta-13.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/jakarta-14.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/jakarta-15.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/jakarta-16.woff2', weight: '800', style: 'normal' },
    { path: '../fonts/jakarta-17.woff2', weight: '800', style: 'normal' },
    { path: '../fonts/jakarta-18.woff2', weight: '800', style: 'normal' },
    { path: '../fonts/jakarta-19.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Digital Studio | استوديو التطوير الرقمي',
    template: '%s | Digital Studio',
  },
  description:
    'استوديو تطوير رقمي متخصص في بناء المواقع، تطبيقات الويب، وأنظمة الأعمال المخصصة.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get('studio_lang')?.value;
  const initialLang: SupportedLang = savedLang === 'en' ? 'en' : 'ar';
  const dir = initialLang === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={initialLang}
      dir={dir}
      suppressHydrationWarning
      className={`${cairo.variable} ${jakarta.variable}`}
    >
      <body
        className="min-h-screen antialiased"
        style={{
          fontFamily:
            initialLang === 'ar'
              ? 'var(--font-cairo), sans-serif'
              : 'var(--font-jakarta), sans-serif',
        }}
      >
        <AppProviders initialLang={initialLang}>{children}</AppProviders>
      </body>
    </html>
  );
}