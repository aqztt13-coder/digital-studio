import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: adminRecord } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (!adminRecord) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : '';

    revalidateTag('studio-public', 'max');
    revalidateTag('site-settings', 'max');
    revalidateTag('projects', 'max');
    revalidateTag('services', 'max');

    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/projects');
    revalidatePath('/services');
    revalidatePath('/contact');
    if (slug) {
      revalidatePath(`/projects/${slug}`);
    }

    return NextResponse.json({ revalidated: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
  }
}