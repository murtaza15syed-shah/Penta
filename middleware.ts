import { NextRequest, NextResponse } from 'next/server';

const ADMIN_COOKIE_NAME = 'penta_admin_session';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Defense-in-depth redirect for unauthenticated admin page visits
  // (Real session verification always happens server-side against Postgres in layout.tsx & every API route)
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const hasCookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (!hasCookie) {
      const loginUrl = new URL('/admin/login', req.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
