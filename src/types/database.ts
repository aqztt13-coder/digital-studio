export type AdminRole = 'admin' | 'super_admin';
export type MessageStatus = 'new' | 'in_progress' | 'completed';
export type SupportedLang = 'ar' | 'en';

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title_ar: string;
  title_en: string;
  slug: string;
  category_ar: string;
  category_en: string;
  short_description_ar: string;
  short_description_en: string;
  detailed_description_ar: string;
  detailed_description_en: string;
  problem_ar: string | null;
  problem_en: string | null;
  solution_ar: string | null;
  solution_en: string | null;
  cover_image: string;
  gallery_images: string[];
  technologies: string[];
  features_ar: string[];
  features_en: string[];
  live_url: string | null;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name_ar: string;
  name_en: string;
  short_description_ar: string;
  short_description_en: string;
  detailed_description_ar: string;
  detailed_description_en: string;
  features_ar: string[];
  features_en: string[];
  icon_or_image: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  inquiry_type: string;
  service_id: string | null;
  requested_service_name: string | null;
  subject: string;
  message: string;
  status: MessageStatus;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  x?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface SiteSettings {
  id: number;
  studio_name: string;
  logo_url: string | null;
  description_ar: string;
  description_en: string;
  email: string;
  phone: string | null;
  social_links: SocialLinks;
  default_language: SupportedLang;
  seo_title_ar: string;
  seo_title_en: string;
  seo_description_ar: string;
  seo_description_en: string;
  updated_at: string;
}