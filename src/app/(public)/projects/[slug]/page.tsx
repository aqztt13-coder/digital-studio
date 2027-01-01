import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProjectBySlug, getPublishedProjects } from '@/lib/data/public';
import { ProjectDetailsClient } from '@/components/public/project-details-client';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'المشروع غير موجود' };
  return {
    title: `${project.title_ar} | ${project.title_en}`,
    description: project.short_description_ar,
    openGraph: {
      title: project.title_ar,
      description: project.short_description_ar,
      images: [project.cover_image],
    },
  };
}

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allPublished = await getPublishedProjects();
  const related = allPublished
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return <ProjectDetailsClient project={project} relatedProjects={related} />;
}