import React from 'react';
import { getSiteSettings } from '@/lib/data/public';
import { AdminLoginClient } from '@/components/admin/admin-login-client';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const settings = await getSiteSettings();
  return <AdminLoginClient settings={settings} />;
}