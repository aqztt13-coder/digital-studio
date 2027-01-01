import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(6).max(128),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `تم تجاوز الحد المسموح لمحاولات الدخول. حاول بعد ${Math.max(
            1,
            Math.ceil(limit.retryAfterSec / 60)
          )} دقيقة.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'يرجى إدخال بريد إلكتروني وكلمة مرور صالحة.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' },
        { status: 401 }
      );
    }

    const { data: adminRecord } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!adminRecord) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'هذا الحساب غير مصرح له بالدخول إلى لوحة التحكم.' },
        { status: 403 }
      );
    }

    const response = NextResponse.json({ success: true }, { status: 200 });
    response.cookies.set('ds_admin_verified', data.user.id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 3600,
      path: '/admin',
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع أثناء التحقق.' },
      { status: 500 }
    );
  }
}