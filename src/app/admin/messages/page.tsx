import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { MessagesInboxClient } from '@/components/admin/messages-inbox-client';
import type { ContactMessage } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('contact_messages')
    .select(
      'id, full_name, email, phone, inquiry_type, service_id, requested_service_name, subject, message, status, is_read, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  return <MessagesInboxClient initialMessages={(data || []) as ContactMessage[]} />;
}