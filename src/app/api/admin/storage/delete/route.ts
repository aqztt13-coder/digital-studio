import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const BUCKET_MARKER = '/storage/v1/object/public/studio-media/';

function extractStoragePath(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const idx = url.indexOf(BUCKET_MARKER);
  if (idx === -1) return null;
  const path = url.slice(idx + BUCKET_MARKER.length).split('?')[0];
  return path && !path.includes('..') ? path : null;
}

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
    const urls: string[] = Array.isArray(body?.urls) ? body.urls : [];
    const paths = urls
      .map(extractStoragePath)
      .filter((p): p is string => Boolean(p));

    if (paths.length === 0) {
      return NextResponse.json({ deleted: 0 }, { status: 200 });
    }

    const { error } = await supabase.storage.from('studio-media').remove(paths);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: paths.length }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 });
  }
}