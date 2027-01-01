import { createClient } from '@/lib/supabase/server';
import type { Project, Service, SiteSettings } from '@/types/database';

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  studio_name: 'Digital Studio',
  logo_url: null,
  description_ar: 'استوديو تطوير رقمي متخصص في بناء المواقع والتطبيقات والأنظمة البرمجية.',
  description_en: 'A digital development studio specializing in websites, applications, and custom software.',
  email: 'contact@digitalstudio.com',
  phone: null,
  social_links: {},
  default_language: 'ar',
  seo_title_ar: 'Digital Studio | استوديو التطوير الرقمي',
  seo_title_en: 'Digital Studio | Software Development Studio',
  seo_description_ar: 'تطوير مواقع، تطبيقات ويب، أنظمة أعمال وحلول برمجية مخصصة.',
  seo_description_en: 'Custom websites, web applications, business systems, and tailored software.',
  updated_at: new Date().toISOString(),
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select(
        'id, studio_name, logo_url, description_ar, description_en, email, phone, social_links, default_language, seo_title_ar, seo_title_en, seo_description_ar, seo_description_en, updated_at'
      )
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return FALLBACK_SETTINGS;
    return data as SiteSettings;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getFeaturedProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select(
        'id, title_ar, title_en, slug, category_ar, category_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, problem_ar, problem_en, solution_ar, solution_en, cover_image, gallery_images, technologies, features_ar, features_en, live_url, is_published, is_featured, display_order, created_at, updated_at'
      )
      .eq('is_published', true)
      .eq('is_featured', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(6);

    if (error || !data) return [];
    return data as Project[];
  } catch {
    return [];
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select(
        'id, title_ar, title_en, slug, category_ar, category_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, problem_ar, problem_en, solution_ar, solution_en, cover_image, gallery_images, technologies, features_ar, features_en, live_url, is_published, is_featured, display_order, created_at, updated_at'
      )
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as Project[];
  } catch {
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select(
        'id, title_ar, title_en, slug, category_ar, category_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, problem_ar, problem_en, solution_ar, solution_en, cover_image, gallery_images, technologies, features_ar, features_en, live_url, is_published, is_featured, display_order, created_at, updated_at'
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error || !data) return null;
    return data as Project;
  } catch {
    return null;
  }
}

export async function getActiveServices(): Promise<Service[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('services')
      .select(
        'id, name_ar, name_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, features_ar, features_en, icon_or_image, is_active, display_order, created_at, updated_at'
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as Service[];
  } catch {
    return [];
  }
}