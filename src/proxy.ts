import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith('/admin');
  const isLoginRoute = pathname === '/admin/login';

  if (isAdminRoute) {
    response.headers.set('Cache-Control', 'private, no-cache');

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      response.cookies.delete('ds_admin_verified');
      if (!isLoginRoute) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = '/admin/login';
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }

    const verifiedUid = request.cookies.get('ds_admin_verified')?.value;
    if (verifiedUid !== session.user.id) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        response.cookies.delete('ds_admin_verified');
        if (!isLoginRoute) {
          const loginUrl = request.nextUrl.clone();
          loginUrl.pathname = '/admin/login';
          return NextResponse.redirect(loginUrl);
        }
        return response;
      }

      const { data: adminRecord } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      if (!adminRecord) {
        response.cookies.delete('ds_admin_verified');
        if (!isLoginRoute) {
          const loginUrl = request.nextUrl.clone();
          loginUrl.pathname = '/admin/login';
          return NextResponse.redirect(loginUrl);
        }
        return response;
      }

      response.cookies.set('ds_admin_verified', user.id, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 3600,
        path: '/admin',
      });
    }

    if (isLoginRoute) {
      const adminUrl = request.nextUrl.clone();
      adminUrl.pathname = '/admin';
      return NextResponse.redirect(adminUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};