'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Mail, Phone } from 'lucide-react';
import { useLanguage } from '@/components/providers/app-providers';
import type { Service, SiteSettings } from '@/types/database';

export function ContactClient({
  services,
  settings,
  initialServiceId,
}: {
  services: Service[];
  settings: SiteSettings;
  initialServiceId?: string;
}) {
  const { lang, t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState(
    lang === 'ar' ? 'طلب مشروع جديد' : 'New Project Inquiry'
  );
  const [serviceId, setServiceId] = useState(initialServiceId || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHp, setWebsiteHp] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setStatus('idle');
    setErrorMsg('');

    const selectedService = services.find((s) => s.id === serviceId);
    const requestedServiceName = selectedService
      ? `${selectedService.name_ar} / ${selectedService.name_en}`
      : null;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          inquiry_type: inquiryType,
          service_id: serviceId || null,
          requested_service_name: requestedServiceName,
          subject,
          message,
          website_hp: websiteHp,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setStatus('error');
        setErrorMsg(result.error || t.contact.error);
      } else {
        setStatus('success');
        setFullName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setStatus('error');
      setErrorMsg(t.contact.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* معلومات التواصل */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">
              {t.contact.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {t.contact.subtitle}
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            {settings.email && (
              <div className="flex items-center gap-3 text-sm text-[var(--text-primary)]">
                <Mail className="h-5 w-5 text-violet-500" />
                <span>{settings.email}</span>
              </div>
            )}
            {settings.phone && (
              <div className="flex items-center gap-3 text-sm text-[var(--text-primary)]">
                <Phone className="h-5 w-5 text-cyan-500" />
                <span dir="ltr">{settings.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* النموذج */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8"
          >
            {/* حقل مخفي للحماية من السبام */}
            <input
              type="text"
              name="website_hp"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {status === 'success' && (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{t.contact.success}</span>
              </div>
            )}

            {status === 'error' && (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {t.contact.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {t.contact.email} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {t.contact.phone}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                  {t.contact.inquiryType} *
                </label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
                >
                  <option value={lang === 'ar' ? 'طلب مشروع جديد' : 'New Project Inquiry'}>
                    {lang === 'ar' ? 'طلب مشروع جديد' : 'New Project Inquiry'}
                  </option>
                  <option value={lang === 'ar' ? 'طلب عرض سعر' : 'Quotation Request'}>
                    {lang === 'ar' ? 'طلب عرض سعر' : 'Quotation Request'}
                  </option>
                  <option value={lang === 'ar' ? 'استشارة تقنية' : 'Technical Consultation'}>
                    {lang === 'ar' ? 'استشارة تقنية' : 'Technical Consultation'}
                  </option>
                  <option value={lang === 'ar' ? 'استفسار عام' : 'General Inquiry'}>
                    {lang === 'ar' ? 'استفسار عام' : 'General Inquiry'}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                {t.contact.service}
              </label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
              >
                <option value="">
                  {lang === 'ar' ? '-- اختر الخدمة (اختياري) --' : '-- Select a service (Optional) --'}
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'ar' ? s.name_ar : s.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                {t.contact.subject} *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]">
                {t.contact.message} *
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? t.contact.submitting : t.contact.submit}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}