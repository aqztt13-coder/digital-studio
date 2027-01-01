import React from 'react';
import type { Metadata } from 'next';
import { getActiveServices } from '@/lib/data/public';
import { ServicesClient } from '@/components/public/services-client';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'الخدمات | Services',
  description: 'خدمات تطوير المواقع والتطبيقات والأنظمة البرمجية في Digital Studio.',
};

export default async function ServicesPage() {
  const services = await getActiveServices();
  return <ServicesClient services={services} />;
}