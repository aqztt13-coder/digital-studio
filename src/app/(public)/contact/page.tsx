import React from 'react';
import type { Metadata } from 'next';
import { getActiveServices, getSiteSettings } from '@/lib/data/public';
import { ContactClient } from '@/components/public/contact-client';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'تواصل معنا | Contact',
  description: 'أرسل استفسارك أو تفاصيل مشروعك إلى فريق Digital Studio.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ service }, services, settings] = await Promise.all([
    searchParams,
    getActiveServices(),
    getSiteSettings(),
  ]);

  return (
    <ContactClient
      services={services}
      settings={settings}
      initialServiceId={service}
    />
  );
}