import React from 'react';
import { getSiteSettings } from '@/lib/data/public';
import { SettingsManagerClient } from '@/components/admin/settings-manager-client';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <SettingsManagerClient initialSettings={settings} />;
}