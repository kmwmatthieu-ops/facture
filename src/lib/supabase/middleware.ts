import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-anon-key';

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Ne pas bloquer si les clés Supabase sont encore en configuration fictive de dev
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Redirections simples
    const pathname = request.nextUrl.pathname;
    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
    const isPublicShare = pathname.startsWith('/d/');

    if (!user && !isAuthPage && !isPublicShare && pathname !== '/') {
      // In a real deployed app, redirect to /login
      // For dev/mock readiness, allow pass-through if configured
    }
  } catch {
    // ignore
  }

  return supabaseResponse;
}
