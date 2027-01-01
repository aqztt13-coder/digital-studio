import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { SiteSettings, Project, Service } from '@/types/database';

function getPublicAnonClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  studio_name: 'Digital Studio',
  logo_url: null,
  description_ar: '',
  description_en: '',
  email: '',
  phone: null,
  social_links: {},
  default_language: 'ar',
  seo_title_ar: '',
  seo_title_en: '',
  seo_description_ar: '',
  seo_description_en: '',
  updated_at: new Date(0).toISOString(),
};

const fetchCachedSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    const supabase = getPublicAnonClient();
    const { data } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    return (data as SiteSettings) || DEFAULT_SETTINGS;
  },
  ['studio-site-settings'],
  { revalidate: 60, tags: ['studio-public', 'site-settings'] }
);

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  return fetchCachedSettings();
});

const fetchCachedProjects = unstable_cache(
  async (): Promise<Project[]> => {
    const supabase = getPublicAnonClient();
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    return (data as Project[]) || [];
  },
  ['studio-published-projects'],
  { revalidate: 60, tags: ['studio-public', 'projects'] }
);

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  return fetchCachedProjects();
});

export const getFeaturedProjects = cache(async (): Promise<Project[]> => {
  const all = await fetchCachedProjects();
  return all.filter((p) => p.is_featured);
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const all = await fetchCachedProjects();
  const match = all.find((p) => p.slug === slug);
  if (match) return match;

  const supabase = getPublicAnonClient();
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return (data as Project) || null;
});

const fetchCachedServices = unstable_cache(
  async (): Promise<Service[]> => {
    const supabase = getPublicAnonClient();
    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    return (data as Service[]) || [];
  },
  ['studio-active-services'],
  { revalidate: 60, tags: ['studio-public', 'services'] }
);

export const getActiveServices = cache(async (): Promise<Service[]> => {
  return fetchCachedServices();
});