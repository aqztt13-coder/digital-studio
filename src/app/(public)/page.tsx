import React from 'react';
import {
  getSiteSettings,
  getFeaturedProjects,
  getActiveServices,
} from '@/lib/data/public';
import { HomeContent } from '@/components/public/home-content';

export const revalidate = 60;

export default async function HomePage() {
  const [settings, featuredProjects, services] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
    getActiveServices(),
  ]);

  return (
    <HomeContent
      settings={settings}
      featuredProjects={featuredProjects}
      services={services}
    />
  );
}