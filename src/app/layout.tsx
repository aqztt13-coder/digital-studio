import type { Metadata } from 'next';
import { Cairo, Plus_Jakarta_Sans } from 'next/font/google';
import { cookies } from 'next/headers';
import { AppProviders } from '@/components/providers/app-providers';
import type { SupportedLang } from '@/types/database';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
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