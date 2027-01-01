const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function uploadStudioImage(
  file: File,
  folder: 'projects' | 'services' | 'branding'
): Promise<{ url?: string; error?: string }> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: 'الصيغ المسموحة أمنياً هي: JPG, PNG, WebP فقط.' };
  }

  if (file.size > MAX_SIZE_BYTES) {
    return { error: 'حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).' };
  }

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || 'فشل رفع الصورة.' };
    }

    return { url: data.url };
  } catch {
    return { error: 'تعذر الاتصال بالخادم لرفع الصورة.' };
  }
}

export async function deleteStudioImages(urls: (string | null | undefined)[]): Promise<void> {
  const validUrls = urls.filter((u): u is string => Boolean(u && u.includes('studio-media')));
  if (validUrls.length === 0) return;

  try {
    await fetch('/api/admin/storage/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls: validUrls }),
    });
  } catch {
    // تجاهل الخطأ الصامت حتى لا يعطّل تجربة الحذف
  }
}

export async function triggerRevalidate(slug?: string): Promise<void> {
  try {
    await fetch('/api/admin/revalidate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    });
  } catch {
    // تجاهل الخطأ الصامت
  }
}