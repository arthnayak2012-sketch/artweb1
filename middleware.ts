import { NextRequest, NextResponse } from 'next/server';

// Paths that are always accessible (admin, api, maintenance page itself)
const BYPASS_PATHS = [
  '/admin',
  '/staff',
  '/maintenance',
  '/api/',
  '/_next/',
  '/favicon.ico',
  '/assets/',
  '/login',
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip static files and prefetch requests (avoids an extra API call per asset)
  if (/\.(?:jpg|jpeg|png|webp|avif|svg|ico|css|js|woff2?|json|txt|xml)$/i.test(pathname)) {
    return NextResponse.next();
  }

  // Always allow bypass paths
  if (BYPASS_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // Check maintenance mode via API (works in Edge runtime — no fs access needed)
  try {
    const apiUrl = new URL('/api/maintenance', req.nextUrl.origin);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000); // 2s timeout
    const res = await fetch(apiUrl.toString(), {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.enabled === true) {
        const url = req.nextUrl.clone();
        url.pathname = '/maintenance';
        return NextResponse.redirect(url);
      }
    }
  } catch {
    // If we can't reach the API (timeout or error), allow access (fail open)
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|assets/).*)',
  ],
};
