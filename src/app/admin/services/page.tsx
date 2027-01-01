import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { ServicesManagerClient } from '@/components/admin/services-manager-client';
import type { Service } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('services')
    .select(
      'id, name_ar, name_en, short_description_ar, short_description_en, detailed_description_ar, detailed_description_en, features_ar, features_en, icon_or_image, is_active, display_order, created_at, updated_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  return <ServicesManagerClient initialServices={(data || []) as Service[]} />;
}