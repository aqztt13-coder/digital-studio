import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProjectsManagerClient } from '@/components/admin/projects-manager-client';
import type { Project } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('projects')
    .select(
      'id, title_ar, title_en, slug, category_ar, category_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, problem_ar, problem_en, solution_ar, solution_en, cover_image, gallery_images, technologies, features_ar, features_en, live_url, is_published, is_featured, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  return <ProjectsManagerClient initialProjects={(data || []) as Project[]} />;
}