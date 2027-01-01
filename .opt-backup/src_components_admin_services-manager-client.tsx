'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Pencil,
  Trash2,
  Power,
  Upload,
  X,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
  Image as ImageIcon,
  FileText,
  ListChecks,
  Type,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { uploadStudioImage, deleteStudioImages, triggerRevalidate } from '@/lib/supabase/storage';
import { useLanguage } from '@/components/providers/app-providers';
import type { Service } from '@/types/database';

interface ServiceFormState {
  name_ar: string;
  name_en: string;
  short_description_ar: string;
  short_description_en: string;
  detailed_description_ar: string;
  detailed_description_en: string;
  features_ar_text: string;
  features_en_text: string;
  icon_or_image: string;
  is_active: boolean;
  display_order: number;
}

const EMPTY_SERVICE: ServiceFormState = {
  name_ar: '',
  name_en: '',
  short_description_ar: '',
  short_description_en: '',
  detailed_description_ar: '',
  detailed_description_en: '',
  features_ar_text: '',
  features_en_text: '',
  icon_or_image: '',
  is_active: true,
  display_order: 0,
};

export function ServicesManagerClient({
  initialServices,
}: {
  initialServices: Service[];
}) {
  const router = useRouter();
  const { lang } = useLanguage();

  const [services, setServices] = useState<Service[]>(initialServices);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_SERVICE);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, display_order: services.length });
    setFeedback(null);
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setForm({
      name_ar: service.name_ar,
      name_en: service.name_en,
      short_description_ar: service.short_description_ar,
      short_description_en: service.short_description_en,
      detailed_description_ar: service.detailed_description_ar,
      detailed_description_en: service.detailed_description_en,
      features_ar_text: (service.features_ar || []).join('\n'),
      features_en_text: (service.features_en || []).join('\n'),
      icon_or_image: service.icon_or_image || '',
      is_active: service.is_active,
      display_order: service.display_order,
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await uploadStudioImage(file, 'services');
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else if (res.url) {
      setForm((prev) => ({ ...prev, icon_or_image: res.url! }));
    }
    setUploading(false);
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);

    const payload = {
      name_ar: form.name_ar.trim(),
      name_en: form.name_en.trim(),
      short_description_ar: form.short_description_ar.trim(),
      short_description_en: form.short_description_en.trim(),
      detailed_description_ar: form.detailed_description_ar.trim(),
      detailed_description_en: form.detailed_description_en.trim(),
      features_ar: form.features_ar_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      features_en: form.features_en_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      icon_or_image: form.icon_or_image.trim() || null,
      is_active: form.is_active,
      display_order: Number(form.display_order) || 0,
    };

    const supabase = createClient();

    if (editingId) {
      const { data, error } = await supabase
        .from('services')
        .update(payload)
        .eq('id', editingId)
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        setSaving(false);
        return;
      }

      setServices((prev) =>
        prev.map((s) => (s.id === editingId ? (data as Service) : s))
      );
      setFeedback({
        type: 'success',
        text: lang === 'ar' ? 'تم تحديث الخدمة بنجاح.' : 'Service updated.',
      });
    } else {
      const { data, error } = await supabase
        .from('services')
        .insert(payload)
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        setSaving(false);
        return;
      }

      setServices((prev) => [data as Service, ...prev]);
      setFeedback({
        type: 'success',
        text: lang === 'ar' ? 'تم إضافة الخدمة بنجاح.' : 'Service created.',
      });
    }

    setSaving(false);
    setModalOpen(false);
    void triggerRevalidate();
      router.refresh();
  };

  const toggleActive = async (service: Service) => {
    const nextVal = !service.is_active;
    const supabase = createClient();
    const { error } = await supabase
      .from('services')
      .update({ is_active: nextVal })
      .eq('id', service.id);

    if (!error) {
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, is_active: nextVal } : s))
      );
      void triggerRevalidate();
      router.refresh();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', deleteTarget.id);

    if (!error) {
      void deleteStudioImages([deleteTarget.icon_or_image]);
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      void triggerRevalidate();
      router.refresh();
    }
    setDeleting(false);
  };

  const inputClass =
    'w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 outline-none transition-all focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            {lang === 'ar' ? 'إدارة الخدمات' : 'Services Management'}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {lang === 'ar'
              ? 'الخدمات المعروضة للعملاء لطلب عرض سعر مخصص (بدون أسعار عامة).'
              : 'Manage studio services shown to clients for custom quotation requests.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 hover:from-violet-700 hover:to-violet-600"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ar' ? 'إضافة خدمة جديدة' : 'Add Service'}</span>
        </button>
      </div>

      {feedback && !modalOpen && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] p-14 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-[var(--text-secondary)] opacity-50" />
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {lang === 'ar' ? 'لم يتم إضافة خدمات بعد.' : 'No services added yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 transition-all hover:border-violet-500/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/10 text-violet-500 ring-1 ring-violet-500/20">
                      {service.icon_or_image?.startsWith('http') ? (
                        <StudioImage
                          src={service.icon_or_image}
                          alt=""
                          className="h-7 w-7 rounded object-contain"
                        />
                      ) : (
                        <Briefcase className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        {lang === 'ar' ? service.name_ar : service.name_en}
                      </h3>
                      <span
                        className={`mt-0.5 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          service.is_active
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-500/10 text-[var(--text-secondary)]'
                        }`}
                      >
                        {service.is_active
                          ? lang === 'ar'
                            ? 'مفعّلة'
                            : 'Active'
                          : lang === 'ar'
                          ? 'معطّلة'
                          : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                    #{service.display_order}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {lang === 'ar'
                    ? service.short_description_ar
                    : service.short_description_en}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-color)] pt-4">
                <button
                  type="button"
                  onClick={() => toggleActive(service)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                >
                  <Power
                    className={`h-3.5 w-3.5 ${
                      service.is_active ? 'text-emerald-500' : 'text-slate-400'
                    }`}
                  />
                  <span>
                    {service.is_active
                      ? lang === 'ar'
                        ? 'تعطيل'
                        : 'Deactivate'
                      : lang === 'ar'
                      ? 'تفعيل'
                      : 'Activate'}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(service)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:bg-violet-600 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(service)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة إضافة / تعديل خدمة — حقول متقابلة ثنائية اللغة داخل بطاقات منظمة */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-2xl">
            {/* رأس ثابت */}
            <div className="flex items-center justify-between border-b border-[var(--border-color)] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600/20 to-cyan-500/20 text-violet-500 ring-1 ring-violet-500/20">
                  <Briefcase className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                    {editingId
                      ? lang === 'ar'
                        ? 'تعديل بيانات الخدمة'
                        : 'Edit Service'
                      : lang === 'ar'
                      ? 'إضافة خدمة جديدة'
                      : 'Create New Service'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {lang === 'ar'
                      ? 'جميع الحقول متقابلة باللغتين العربية والإنجليزية في شاشة واحدة'
                      : 'All bilingual fields paired side-by-side in one view'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* جسم النموذج */}
            <form
              id="service-form"
              onSubmit={handleSave}
              className="flex-1 space-y-5 overflow-y-auto bg-[var(--bg-primary)]/40 p-6"
            >
              {feedback && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-500">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* البطاقة 1: الاسم والهوية */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
                <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-xs font-bold text-[var(--text-primary)]">
                  <Type className="h-4 w-4 text-violet-500" />
                  <span>{lang === 'ar' ? '1. اسم الخدمة' : '1. Service Title'}</span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span>اسم الخدمة *</span>
                      <span className="rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                        AR
                      </span>
                    </label>
                    <input
                      required
                      value={form.name_ar}
                      onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                      placeholder="مثال: تطوير تطبيقات الويب"
                      className={inputClass}
                    />
                  </div>
                  <div dir="ltr">
                    <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span>Service Name *</span>
                      <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-500">
                        EN
                      </span>
                    </label>
                    <input
                      required
                      value={form.name_en}
                      onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                      placeholder="e.g. Web Application Development"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* البطاقة 2: الأوصاف */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
                <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-xs font-bold text-[var(--text-primary)]">
                  <FileText className="h-4 w-4 text-cyan-500" />
                  <span>{lang === 'ar' ? '2. الوصف المختصر والتفصيلي' : '2. Descriptions'}</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                        <span>وصف مختصر *</span>
                        <span className="rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                          AR
                        </span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={form.short_description_ar}
                        onChange={(e) =>
                          setForm({ ...form, short_description_ar: e.target.value })
                        }
                        placeholder="ملخص سريع يظهر في بطاقة الخدمة..."
                        className={inputClass}
                      />
                    </div>
                    <div dir="ltr">
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                        <span>Short Description *</span>
                        <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-500">
                          EN
                        </span>
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={form.short_description_en}
                        onChange={(e) =>
                          setForm({ ...form, short_description_en: e.target.value })
                        }
                        placeholder="Brief summary shown on the service card..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                        <span>الوصف التفصيلي *</span>
                        <span className="rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                          AR
                        </span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={form.detailed_description_ar}
                        onChange={(e) =>
                          setForm({ ...form, detailed_description_ar: e.target.value })
                        }
                        placeholder="تفاصيل التنفيذ والقيمة المضافة للعميل..."
                        className={inputClass}
                      />
                    </div>
                    <div dir="ltr">
                      <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                        <span>Detailed Description *</span>
                        <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-500">
                          EN
                        </span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={form.detailed_description_en}
                        onChange={(e) =>
                          setForm({ ...form, detailed_description_en: e.target.value })
                        }
                        placeholder="Engineering approach and deliverables..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* البطاقة 3: المميزات ونطاق العمل */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
                <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-xs font-bold text-[var(--text-primary)]">
                  <ListChecks className="h-4 w-4 text-emerald-500" />
                  <span>
                    {lang === 'ar'
                      ? '3. المميزات ونطاق العمل (كل ميزة في سطر)'
                      : '3. Key Features & Scope (one per line)'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span>المميزات بالعربية</span>
                      <span className="rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                        AR
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.features_ar_text}
                      onChange={(e) => setForm({ ...form, features_ar_text: e.target.value })}
                      placeholder={"تصميم متجاوب لجميع الشاشات\nلوحة تحكم متكاملة\nأداء عالٍ وحماية متقدمة"}
                      className={inputClass}
                    />
                  </div>
                  <div dir="ltr">
                    <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span>Features in English</span>
                      <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-bold text-cyan-500">
                        EN
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.features_en_text}
                      onChange={(e) => setForm({ ...form, features_en_text: e.target.value })}
                      placeholder={"Responsive UI/UX\nFull Admin Dashboard\nHigh Performance & Security"}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* البطاقة 4: الأيقونة وإعدادات العرض */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
                <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-xs font-bold text-[var(--text-primary)]">
                  <SlidersHorizontal className="h-4 w-4 text-violet-500" />
                  <span>{lang === 'ar' ? '4. الأيقونة وإعدادات العرض' : '4. Media & Display Settings'}</span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-3.5">
                    <div className="flex items-center gap-3">
                      {form.icon_or_image ? (
                        <StudioImage
                          src={form.icon_or_image}
                          alt=""
                          className="h-10 w-10 rounded-lg border border-[var(--border-color)] object-contain p-1"
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                          <ImageIcon className="h-4 w-4" />
                        </span>
                      )}
                      <div>
                        <p className="text-xs font-bold">أيقونة أو صورة الخدمة</p>
                        {form.icon_or_image ? (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, icon_or_image: '' })}
                            className="text-[11px] font-medium text-rose-500 hover:underline"
                          >
                            إزالة الصورة
                          </button>
                        ) : (
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            اختياري — PNG, SVG, WebP
                          </p>
                        )}
                      </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-violet-600/15 px-3 py-1.5 text-xs font-bold text-violet-600 transition-colors hover:bg-violet-600 hover:text-white dark:text-violet-300">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploading ? '...' : 'رفع'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-3.5">
                    <div className="w-28">
                      <label className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                        ترتيب العرض
                      </label>
                      <input
                        type="number"
                        value={form.display_order}
                        onChange={(e) =>
                          setForm({ ...form, display_order: parseInt(e.target.value || '0', 10) })
                        }
                        className="mt-1 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-bold outline-none focus:border-violet-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setForm({ ...form, is_active: !form.is_active })}
                      className="flex items-center gap-3"
                    >
                      <span className="text-xs font-bold">
                        {form.is_active ? 'خدمة مفعّلة' : 'خدمة معطّلة'}
                      </span>
                      <span
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          form.is_active ? 'bg-emerald-500' : 'bg-slate-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            form.is_active
                              ? lang === 'ar'
                                ? '-translate-x-6'
                                : 'translate-x-6'
                              : lang === 'ar'
                              ? '-translate-x-1'
                              : 'translate-x-1'
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* تذييل ثابت */}
            <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-[var(--border-color)] px-5 py-2.5 text-xs font-semibold hover:bg-[var(--bg-muted)]"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                form="service-form"
                disabled={saving || uploading}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 hover:from-violet-700 hover:to-violet-600 disabled:opacity-60"
              >
                {saving ? 'جاري الحفظ...' : 'حفظ الخدمة'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* تأكيد الحذف */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <h3 className="text-base font-extrabold">
              {lang === 'ar' ? 'تأكيد حذف الخدمة' : 'Confirm Service Deletion'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {lang === 'ar'
                ? `هل أنت متأكد من حذف الخدمة "${deleteTarget.name_ar}"؟`
                : `Delete "${deleteTarget.name_en}" permanently?`}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--border-color)] px-4 py-2 text-xs font-semibold"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                {deleting ? 'جاري الحذف...' : 'حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}