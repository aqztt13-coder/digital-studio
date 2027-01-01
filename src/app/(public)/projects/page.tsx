import React from 'react';
import type { Metadata } from 'next';
import { getPublishedProjects } from '@/lib/data/public';
import { ProjectsClient } from '@/components/public/projects-client';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'المشاريع | Projects',
  description: 'استعرض أحدث المشاريع والأنظمة البرمجية المطورة في Digital Studio.',
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return <ProjectsClient projects={projects} />;
}