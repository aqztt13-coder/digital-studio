'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Upload,
  Globe,
  Building2,
  Share2,
  SearchCheck,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { uploadStudioImage, triggerRevalidate } from '@/lib/supabase/storage';
import { useLanguage } from '@/components/providers/app-providers';
import type { SiteSettings, SupportedLang } from '@/types/database';

export function SettingsManagerClient({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const { lang } = useLanguage();

  const [studioName, setStudioName] = useState(initialSettings.studio_name);
  const [logoUrl, setLogoUrl] = useState(initialSettings.logo_url || '');
  const [descriptionAr, setDescriptionAr] = useState(initialSettings.description_ar);
  const [descriptionEn, setDescriptionEn] = useState(initialSettings.description_en);
  const [email, setEmail] = useState(initialSettings.email);
  const [phone, setPhone] = useState(initialSettings.phone || '');
  const [defaultLanguage, setDefaultLanguage] = useState<SupportedLang>(
    initialSettings.default_language
  );

  const [github, setGithub] = useState(initialSettings.social_links?.github || '');
  const [linkedin, setLinkedin] = useState(initialSettings.social_links?.linkedin || '');
  const [xLink, setXLink] = useState(initialSettings.social_links?.x || '');
  const [instagram, setInstagram] = useState(initialSettings.social_links?.instagram || '');
  const [whatsapp, setWhatsapp] = useState(initialSettings.social_links?.whatsapp || '');

  const [seoTitleAr, setSeoTitleAr] = useState(initialSettings.seo_title_ar);
  const [seoTitleEn, setSeoTitleEn] = useState(initialSettings.seo_title_en);
  const [seoDescAr, setSeoDescAr] = useState(initialSettings.seo_description_ar);
  const [seoDescEn, setSeoDescEn] = useState(initialSettings.seo_description_en);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setFeedback(null);

    const res = await uploadStudioImage(file, 'branding');
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else if (res.url) {
      setLogoUrl(res.url);
    }
    setUploadingLogo(false);
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from('site_settings')
      .update({
        studio_name: studioName.trim(),
        logo_url: logoUrl.trim() || null,
        description_ar: descriptionAr.trim(),
        description_en: descriptionEn.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        default_language: defaultLanguage,
        social_links: {
          github: github.trim(),
          linkedin: linkedin.trim(),
          x: xLink.trim(),
          instagram: instagram.trim(),
          whatsapp: whatsapp.trim(),
        },
        seo_title_ar: seoTitleAr.trim(),
        seo_title_en: seoTitleEn.trim(),
        seo_description_ar: seoDescAr.trim(),
        seo_description_en: seoDescEn.trim(),
      })
      .eq('id', 1);

    if (error) {
      setFeedback({ type: 'error', text: error.message });
    } else {
      setFeedback({
        type: 'success',
        text:
          lang === 'ar'
            ? 'تم حفظ إعدادات الموقع بنجاح وستنعكس مباشرة على الموقع العام.'
            : 'Website settings saved successfully.',
      });
      void triggerRevalidate();
      router.refresh();
    }

    setSaving(false);
  };

  const inputClass =
    'w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            {lang === 'ar' ? 'إعدادات الموقع' : 'Website Settings'}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {lang === 'ar'
              ? 'إدارة هوية الاستوديو، معلومات التواصل، الروابط الاجتماعية، وإعدادات SEO.'
              : 'Manage studio identity, contact info, social links, and SEO metadata.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingLogo}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 hover:from-violet-700 hover:to-violet-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'جاري الحفظ...' : lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. هوية الاستوديو والشعار */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-sm font-bold">
          <Building2 className="h-4 w-4 text-violet-500" />
          <span>{lang === 'ar' ? '1. هوية الاستوديو والشعار' : '1. Studio Identity & Logo'}</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">اسم الاستوديو *</label>
            <input
              required
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <StudioImage
                  src={logoUrl}
                  alt="Logo"
                  className="h-10 w-10 rounded-lg border border-[var(--border-color)] object-contain p-1"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                  <ImageIcon className="h-4 w-4" />
                </span>
              )}
              <div>
                <p className="text-xs font-bold">شعار الاستوديو</p>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="text-[11px] text-rose-500 hover:underline"
                  >
                    إزالة الشعار
                  </button>
                )}
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-violet-600/15 px-3 py-1.5 text-xs font-bold text-violet-600 hover:bg-violet-600 hover:text-white dark:text-violet-300">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingLogo ? 'جاري الرفع...' : 'رفع شعار'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">الوصف بالعربية *</label>
            <textarea
              required
              rows={3}
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              className={inputClass}
            />
          </div>

          <div dir="ltr">
            <label className="mb-1.5 block text-xs font-semibold">Description (English) *</label>
            <textarea
              required
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* 2. معلومات التواصل واللغة الافتراضية */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-sm font-bold">
          <Globe className="h-4 w-4 text-cyan-500" />
          <span>{lang === 'ar' ? '2. التواصل واللغة الافتراضية' : '2. Contact & Default Language'}</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">البريد الإلكتروني *</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">رقم الهاتف</label>
            <input
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">اللغة الافتراضية للموقع</label>
            <select
              value={defaultLanguage}
              onChange={(e) => setDefaultLanguage(e.target.value as SupportedLang)}
              className={inputClass}
            >
              <option value="ar">العربية (RTL)</option>
              <option value="en">English (LTR)</option>
            </select>
          </div>
        </div>
      </section>

      {/* 3. روابط التواصل الاجتماعي */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-sm font-bold">
          <Share2 className="h-4 w-4 text-emerald-500" />
          <span>{lang === 'ar' ? '3. روابط التواصل الاجتماعي' : '3. Social Media Links'}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" dir="ltr">
          <div>
            <label className="mb-1 block text-xs font-semibold">GitHub URL</label>
            <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/..." className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">LinkedIn URL</label>
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/..." className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">X (Twitter) URL</label>
            <input value={xLink} onChange={(e) => setXLink(e.target.value)} placeholder="https://x.com/..." className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/..." className={inputClass} />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold">WhatsApp URL</label>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="https://wa.me/..." className={inputClass} />
          </div>
        </div>
      </section>

      {/* 4. إعدادات محركات البحث SEO */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-sm font-bold">
          <SearchCheck className="h-4 w-4 text-amber-500" />
          <span>{lang === 'ar' ? '4. إعدادات محركات البحث (SEO)' : '4. Basic SEO Settings'}</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">عنوان SEO (عربي)</label>
            <input value={seoTitleAr} onChange={(e) => setSeoTitleAr(e.target.value)} className={inputClass} />
          </div>
          <div dir="ltr">
            <label className="mb-1.5 block text-xs font-semibold">SEO Title (English)</label>
            <input value={seoTitleEn} onChange={(e) => setSeoTitleEn(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">وصف SEO (عربي)</label>
            <textarea rows={2} value={seoDescAr} onChange={(e) => setSeoDescAr(e.target.value)} className={inputClass} />
          </div>
          <div dir="ltr">
            <label className="mb-1.5 block text-xs font-semibold">SEO Description (English)</label>
            <textarea rows={2} value={seoDescEn} onChange={(e) => setSeoDescEn(e.target.value)} className={inputClass} />
          </div>
        </div>
      </section>
    </form>
  );
}