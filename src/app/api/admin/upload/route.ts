import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_FOLDERS = new Set(['projects', 'services', 'branding']);

function detectImageType(bytes: Uint8Array): { ext: string; mime: string } | null {
  // PNG: 89 50 4E 47
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 });
    }

    const { data: adminRecord } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (!adminRecord) {
      return NextResponse.json({ error: 'صلاحية غير كافية.' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'projects');

    if (!ALLOWED_FOLDERS.has(folder)) {
      return NextResponse.json({ error: 'مسار تخزين غير صالح.' }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'لم يتم إرفاق ملف.' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'حجم الصورة يجب أن يكون أقل من 5 ميجابايت.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    // التحقق من البصمة الحقيقية للصورة (Magic Bytes) لمنع الملفات المزيفة و XSS عبر SVG
    const detected = detectImageType(bytes);
    if (!detected) {
      return NextResponse.json(
        { error: 'نوع الملف غير مدعوم أو مزيف. المسموح أمنياً: PNG, JPG, WebP فقط.' },
        { status: 400 }
      );
    }

    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${detected.ext}`;
    const filePath = `${folder}/${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('studio-media')
      .upload(filePath, bytes, {
        contentType: detected.mime,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: 'تعذر رفع الصورة إلى الخادم.' }, { status: 500 });
    }

    const { data } = supabase.storage.from('studio-media').getPublicUrl(filePath);
    return NextResponse.json({ url: data.publicUrl }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'حدث خطأ أثناء معالجة الملف.' }, { status: 500 });
  }
}