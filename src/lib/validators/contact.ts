import { z } from 'zod';

export const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'الاسم يجب أن لا يقل عن حرفين').max(120),
  email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح').max(150),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  inquiry_type: z.string().trim().min(2, 'يرجى تحديد نوع الاستفسار').max(80),
  service_id: z.string().uuid().optional().nullable().or(z.literal('')),
  requested_service_name: z.string().trim().max(120).optional().nullable(),
  subject: z.string().trim().min(3, 'الموضوع قصير جداً').max(180),
  message: z.string().trim().min(10, 'يرجى كتابة تفاصيل أكثر عن المشروع').max(4000),
  website_hp: z.string().optional(), // حقل مخفي للحماية من السبام
});

export type ContactFormInput = z.infer<typeof contactSchema>;