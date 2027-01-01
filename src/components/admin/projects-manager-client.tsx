'use client';

import { StudioImage } from '@/components/shared/studio-image';
import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Upload,
  X,
  ExternalLink,
  FolderKanban,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { uploadStudioImage, deleteStudioImages, triggerRevalidate } from '@/lib/supabase/storage';
import { useLanguage } from '@/components/providers/app-providers';
import type { Project } from '@/types/database';

interface ProjectFormState {
  title_ar: string;
  title_en: string;
  slug: string;
  category_ar: string;
  category_en: string;
  short_description_ar: string;
  short_description_en: string;
  detailed_description_ar: string;
  detailed_description_en: string;
  problem_ar: string;
  problem_en: string;
  solution_ar: string;
  solution_en: string;
  cover_image: string;
  gallery_images: string[];
  technologies_text: string;
  features_ar_text: string;
  features_en_text: string;
  live_url: string;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
}

const EMPTY_FORM: ProjectFormState = {
  title_ar: '',
  title_en: '',
  slug: '',
  category_ar: '',
  category_en: '',
  short_description_ar: '',
  short_description_en: '',
  detailed_description_ar: '',
  detailed_description_en: '',
  problem_ar: '',
  problem_en: '',
  solution_ar: '',
  solution_en: '',
  cover_image: '',
  gallery_images: [],
  technologies_text: '',
  features_ar_text: '',
  features_en_text: '',
  live_url: '',
  is_published: false,
  is_featured: false,
  display_order: 0,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function ProjectsManagerClient({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const router = useRouter();
  const { lang } = useLanguage();

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title_ar.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category_ar.toLowerCase().includes(q) ||
        p.category_en.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: projects.length });
    setFeedback(null);
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title_ar: project.title_ar,
      title_en: project.title_en,
      slug: project.slug,
      category_ar: project.category_ar,
      category_en: project.category_en,
      short_description_ar: project.short_description_ar,
      short_description_en: project.short_description_en,
      detailed_description_ar: project.detailed_description_ar,
      detailed_description_en: project.detailed_description_en,
      problem_ar: project.problem_ar || '',
      problem_en: project.problem_en || '',
      solution_ar: project.solution_ar || '',
      solution_en: project.solution_en || '',
      cover_image: project.cover_image,
      gallery_images: project.gallery_images || [],
      technologies_text: (project.technologies || []).join(', '),
      features_ar_text: (project.features_ar || []).join('\n'),
      features_en_text: (project.features_en || []).join('\n'),
      live_url: project.live_url || '',
      is_published: project.is_published,
      is_featured: project.is_featured,
      display_order: project.display_order,
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setFeedback(null);

    const res = await uploadStudioImage(file, 'projects');
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else if (res.url) {
      setForm((prev) => ({ ...prev, cover_image: res.url! }));
    }
    setUploadingCover(false);
    e.target.value = '';
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = 8 - form.gallery_images.length;
    if (remaining <= 0) {
      setFeedback({
        type: 'error',
        text: lang === 'ar' ? 'الحد الأقصى لمعرض الصور هو 8 صور.' : 'Maximum 8 gallery images allowed.',
      });
      return;
    }

    setUploadingGallery(true);
    setFeedback(null);

    const selected = files.slice(0, remaining);
    const uploadedUrls: string[] = [];

    for (const file of selected) {
      const res = await uploadStudioImage(file, 'projects');
      if (res.error) {
        setFeedback({ type: 'error', text: res.error });
      } else if (res.url) {
        uploadedUrls.push(res.url);
      }
    }

    if (uploadedUrls.length > 0) {
      setForm((prev) => ({
        ...prev,
        gallery_images: [...prev.gallery_images, ...uploadedUrls].slice(0, 8),
      }));
    }

    setUploadingGallery(false);
    e.target.value = '';
  };

  const removeGalleryImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (!form.cover_image.trim()) {
      setFeedback({
        type: 'error',
        text: lang === 'ar' ? 'يرجى رفع صورة غلاف للمشروع.' : 'Please upload a cover image.',
      });
      return;
    }

    const finalSlug = slugify(form.slug || form.title_en);
    if (!finalSlug) {
      setFeedback({
        type: 'error',
        text: lang === 'ar' ? 'يرجى إدخال رابط فريد (Slug) بالإنجليزية.' : 'Please enter a valid slug.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const payload = {
      title_ar: form.title_ar.trim(),
      title_en: form.title_en.trim(),
      slug: finalSlug,
      category_ar: form.category_ar.trim(),
      category_en: form.category_en.trim(),
      short_description_ar: form.short_description_ar.trim(),
      short_description_en: form.short_description_en.trim(),
      detailed_description_ar: form.detailed_description_ar.trim(),
      detailed_description_en: form.detailed_description_en.trim(),
      problem_ar: form.problem_ar.trim() || null,
      problem_en: form.problem_en.trim() || null,
      solution_ar: form.solution_ar.trim() || null,
      solution_en: form.solution_en.trim() || null,
      cover_image: form.cover_image.trim(),
      gallery_images: form.gallery_images,
      technologies: form.technologies_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features_ar: form.features_ar_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      features_en: form.features_en_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      live_url: form.live_url.trim() || null,
      is_published: form.is_published,
      is_featured: form.is_featured,
      display_order: Number(form.display_order) || 0,
    };

    const supabase = createClient();

    if (editingId) {
      const { data, error } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', editingId)
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        setSaving(false);
        return;
      }

      setProjects((prev) =>
        prev.map((p) => (p.id === editingId ? (data as Project) : p))
      );
      setFeedback({
        type: 'success',
        text: lang === 'ar' ? 'تم تحديث المشروع بنجاح.' : 'Project updated successfully.',
      });
    } else {
      const { data, error } = await supabase
        .from('projects')
        .insert(payload)
        .select()
        .single();

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        setSaving(false);
        return;
      }

      setProjects((prev) => [data as Project, ...prev]);
      setFeedback({
        type: 'success',
        text: lang === 'ar' ? 'تم إضافة المشروع بنجاح.' : 'Project created successfully.',
      });
    }

    setSaving(false);
    setModalOpen(false);
    void triggerRevalidate();
      router.refresh();
  };

  const toggleFlag = async (
    project: Project,
    field: 'is_published' | 'is_featured'
  ) => {
    const nextValue = !project[field];
    const supabase = createClient();
    const { error } = await supabase
      .from('projects')
      .update({ [field]: nextValue })
      .eq('id', project.id);

    if (!error) {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, [field]: nextValue } : p))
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
      .from('projects')
      .delete()
      .eq('id', deleteTarget.id);

    if (!error) {
      void deleteStudioImages([deleteTarget.cover_image, ...(deleteTarget.gallery_images || [])]);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      void triggerRevalidate();
      router.refresh();
    }
    setDeleting(false);
  };

  return (
    <div className="space-y-6">
      {/* الرأس */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            {lang === 'ar' ? 'إدارة المشاريع' : 'Projects Management'}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {lang === 'ar'
              ? `إجمالي المشاريع المسجلة: ${projects.length}`
              : `Total projects: ${projects.length}`}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/20 hover:bg-violet-700"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ar' ? 'إضافة مشروع جديد' : 'Add New Project'}</span>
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
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* شريط البحث */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)] start-3.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث باسم المشروع أو التصنيف...' : 'Search projects...'}
          className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 ps-10 pe-4 text-sm text-[var(--text-primary)] outline-none focus:border-violet-500"
        />
      </div>

      {/* قائمة المشاريع */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] p-14 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-[var(--text-secondary)] opacity-50" />
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {lang === 'ar' ? 'لا توجد مشاريع مطابقة حالياً.' : 'No projects found.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]"
            >
              <div className="relative aspect-video w-full bg-[var(--bg-muted)]">
                <StudioImage
                  src={project.cover_image}
                  alt={lang === 'ar' ? project.title_ar : project.title_en}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 flex gap-1.5 start-3">
                  <span
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold backdrop-blur-md ${
                      project.is_published
                        ? 'bg-emerald-600/90 text-white'
                        : 'bg-amber-600/90 text-white'
                    }`}
                  >
                    {project.is_published
                      ? lang === 'ar'
                        ? 'منشور'
                        : 'Published'
                      : lang === 'ar'
                      ? 'مسودة'
                      : 'Draft'}
                  </span>
                  {project.is_featured && (
                    <span className="rounded-lg bg-violet-600/90 px-2 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                      {lang === 'ar' ? 'مميز' : 'Featured'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-violet-500">
                      {lang === 'ar' ? project.category_ar : project.category_en}
                    </p>
                    <h3 className="mt-0.5 truncate text-base font-bold text-[var(--text-primary)]">
                      {lang === 'ar' ? project.title_ar : project.title_en}
                    </h3>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      /{project.slug}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                    #{project.display_order}
                  </span>
                </div>

                {/* أزرار الإجراءات السريعة */}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-4 mt-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFlag(project, 'is_published')}
                      title={project.is_published ? 'إلغاء النشر' : 'نشر المشروع'}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                    >
                      {project.is_published ? (
                        <Eye className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFlag(project, 'is_featured')}
                      title={project.is_featured ? 'إزالة من المميزة' : 'تمييز في الرئيسية'}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          project.is_featured ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>

                    {project.is_published && (
                      <a
                        href={`/projects/${project.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        title="معاينة الصفحة"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-violet-600 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-600 hover:text-white dark:text-rose-400"
                      title={lang === 'ar' ? 'حذف' : 'Delete'}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة إضافة / تعديل مشروع */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] px-6 py-4">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                {editingId
                  ? lang === 'ar'
                    ? 'تعديل المشروع'
                    : 'Edit Project'
                  : lang === 'ar'
                  ? 'إضافة مشروع جديد'
                  : 'New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-5 overflow-y-auto p-6">
              {feedback && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-600 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* العناوين والرابط الفريد */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">العنوان بالعربية *</label>
                  <input
                    required
                    value={form.title_ar}
                    onChange={(e) => setForm({ ...form, title_ar: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Title (English) *</label>
                  <input
                    required
                    dir="ltr"
                    value={form.title_en}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title_en: val,
                        slug: editingId ? prev.slug : slugify(val),
                      }));
                    }}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Slug (الرابط الفريد) *</label>
                  <input
                    required
                    dir="ltr"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                    placeholder="my-project-slug"
                  />
                </div>
              </div>

              {/* التصنيف والترتيب */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">التصنيف بالعربية *</label>
                  <input
                    required
                    value={form.category_ar}
                    onChange={(e) => setForm({ ...form, category_ar: e.target.value })}
                    placeholder="تطبيق ويب"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Category (English) *</label>
                  <input
                    required
                    dir="ltr"
                    value={form.category_en}
                    onChange={(e) => setForm({ ...form, category_en: e.target.value })}
                    placeholder="Web Application"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">ترتيب العرض</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) =>
                      setForm({ ...form, display_order: parseInt(e.target.value || '0', 10) })
                    }
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* صورة الغلاف */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">صورة الغلاف (Cover Image) *</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      الحد الأقصى 5MB — JPG, PNG, WebP
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingCover ? 'جاري الرفع...' : 'رفع صورة غلاف'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.cover_image && (
                  <div className="mt-3 flex items-center gap-3">
                    <StudioImage
                      src={form.cover_image}
                      alt="Cover preview"
                      className="h-20 w-36 rounded-xl border border-[var(--border-color)] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, cover_image: '' })}
                      className="rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-500 hover:bg-rose-500/20"
                    >
                      إزالة الصورة
                    </button>
                  </div>
                )}
              </div>

              {/* معرض الصور (حتى 8 صور) */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">
                      معرض الصور ({form.gallery_images.length} / 8)
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      يمكنك رفع عدة صور معاً بحد أقصى 8 صور
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-muted)]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingGallery ? 'جاري الرفع...' : 'إضافة صور للمعرض'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleGalleryUpload}
                      disabled={uploadingGallery || form.gallery_images.length >= 8}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.gallery_images.length > 0 && (
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {form.gallery_images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="group relative aspect-video overflow-hidden rounded-lg border border-[var(--border-color)]">
                        <StudioImage src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-1 rounded-full bg-rose-600 p-1 text-white opacity-90 end-1 hover:bg-rose-700"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* الأوصاف المختصرة والتفصيلية */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">وصف مختصر (عربي) *</label>
                  <textarea
                    required
                    rows={2}
                    value={form.short_description_ar}
                    onChange={(e) => setForm({ ...form, short_description_ar: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Short Description (EN) *</label>
                  <textarea
                    required
                    dir="ltr"
                    rows={2}
                    value={form.short_description_en}
                    onChange={(e) => setForm({ ...form, short_description_en: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">وصف تفصيلي (عربي) *</label>
                  <textarea
                    required
                    rows={4}
                    value={form.detailed_description_ar}
                    onChange={(e) => setForm({ ...form, detailed_description_ar: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Detailed Description (EN) *</label>
                  <textarea
                    required
                    dir="ltr"
                    rows={4}
                    value={form.detailed_description_en}
                    onChange={(e) => setForm({ ...form, detailed_description_en: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* المشكلة والحل */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">المشكلة / الحاجة (عربي)</label>
                  <textarea
                    rows={2}
                    value={form.problem_ar}
                    onChange={(e) => setForm({ ...form, problem_ar: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Problem / Need (EN)</label>
                  <textarea
                    dir="ltr"
                    rows={2}
                    value={form.problem_en}
                    onChange={(e) => setForm({ ...form, problem_en: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">الحل المقترح (عربي)</label>
                  <textarea
                    rows={2}
                    value={form.solution_ar}
                    onChange={(e) => setForm({ ...form, solution_ar: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Proposed Solution (EN)</label>
                  <textarea
                    dir="ltr"
                    rows={2}
                    value={form.solution_en}
                    onChange={(e) => setForm({ ...form, solution_en: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* التقنيات والمميزات والرابط */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    التقنيات المستخدمة (مفصولة بفاصلة)
                  </label>
                  <input
                    dir="ltr"
                    value={form.technologies_text}
                    onChange={(e) => setForm({ ...form, technologies_text: e.target.value })}
                    placeholder="Next.js, TypeScript, Tailwind CSS, Supabase"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">رابط المشروع المباشر (Live URL)</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={form.live_url}
                    onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    المميزات الرئيسية بالعربية (كل ميزة في سطر)
                  </label>
                  <textarea
                    rows={3}
                    value={form.features_ar_text}
                    onChange={(e) => setForm({ ...form, features_ar_text: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Key Features in English (one per line)
                  </label>
                  <textarea
                    dir="ltr"
                    rows={3}
                    value={form.features_en_text}
                    onChange={(e) => setForm({ ...form, features_en_text: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* خيارات النشر والتمييز */}
              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="h-4 w-4 accent-violet-600"
                  />
                  <span>{lang === 'ar' ? 'نشر المشروع للعامة' : 'Publish project'}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="h-4 w-4 accent-violet-600"
                  />
                  <span>{lang === 'ar' ? 'عرض كمشروع مميز في الرئيسية' : 'Show as Featured'}</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[var(--border-color)] pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-color)] px-5 py-2.5 text-xs font-semibold hover:bg-[var(--bg-muted)]"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingCover || uploadingGallery}
                  className="rounded-xl bg-violet-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving
                    ? lang === 'ar'
                      ? 'جاري الحفظ...'
                      : 'Saving...'
                    : lang === 'ar'
                    ? 'حفظ المشروع'
                    : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نافذة تأكيد الحذف */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <h3 className="text-base font-extrabold text-[var(--text-primary)]">
              {lang === 'ar' ? 'تأكيد حذف المشروع' : 'Confirm Project Deletion'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {lang === 'ar'
                ? `هل أنت متأكد من حذف المشروع "${deleteTarget.title_ar}" نهائياً؟`
                : `Are you sure you want to permanently delete "${deleteTarget.title_en}"?`}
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
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting
                  ? lang === 'ar'
                    ? 'جاري الحذف...'
                    : 'Deleting...'
                  : lang === 'ar'
                  ? 'حذف نهائي'
                  : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}