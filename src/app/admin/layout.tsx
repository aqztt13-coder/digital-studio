import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = {
  title: 'لوحة التحكم | Digital Studio Admin',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const initialCollapsed = cookieStore.get('ds_sidebar_collapsed')?.value === 'true';

  return <AdminShell initialCollapsed={initialCollapsed}>{children}</AdminShell>;
}