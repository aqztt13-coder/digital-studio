import React from 'react';
import { getDashboardOverview } from '@/lib/data/admin';
import { DashboardOverviewClient } from '@/components/admin/dashboard-overview-client';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const { stats, recentProjects, recentMessages } = await getDashboardOverview();

  return (
    <DashboardOverviewClient
      stats={stats}
      recentProjects={recentProjects}
      recentMessages={recentMessages}
    />
  );
}