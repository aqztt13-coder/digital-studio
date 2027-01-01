import { createClient } from '@/lib/supabase/server';
import type { Project, ContactMessage } from '@/types/database';

export interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  unpublishedProjects: number;
  featuredProjects: number;
  totalServices: number;
  activeServices: number;
  totalMessages: number;
  unreadMessages: number;
}

export async function getDashboardOverview(): Promise<{
  stats: DashboardStats;
  recentProjects: Pick<Project, 'id' | 'title_ar' | 'title_en' | 'slug' | 'is_published' | 'is_featured' | 'created_at'>[];
  recentMessages: Pick<ContactMessage, 'id' | 'full_name' | 'subject' | 'status' | 'is_read' | 'created_at'>[];
}> {
  const supabase = await createClient();

  const [projectsRes, servicesRes, messagesRes] = await Promise.all([
    supabase
      .from('projects')
      .select('id, title_ar, title_en, slug, is_published, is_featured, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('services').select('id, is_active'),
    supabase
      .from('contact_messages')
      .select('id, full_name, subject, status, is_read, created_at')
      .order('created_at', { ascending: false }),
  ]);

  const projects = projectsRes.data || [];
  const services = servicesRes.data || [];
  const messages = messagesRes.data || [];

  const publishedProjects = projects.filter((p) => p.is_published).length;
  const featuredProjects = projects.filter((p) => p.is_featured).length;
  const activeServices = services.filter((s) => s.is_active).length;
  const unreadMessages = messages.filter((m) => !m.is_read).length;

  return {
    stats: {
      totalProjects: projects.length,
      publishedProjects,
      unpublishedProjects: projects.length - publishedProjects,
      featuredProjects,
      totalServices: services.length,
      activeServices,
      totalMessages: messages.length,
      unreadMessages,
    },
    recentProjects: projects.slice(0, 5),
    recentMessages: messages.slice(0, 5),
  };
}