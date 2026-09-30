import { NextRequest, NextResponse } from 'next/server';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

const roleRoutes: Record<string, string> = {
  '/student': 'STUDENT',
  '/organizer': 'ORGANIZER',
  '/admin': 'ADMIN',
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const matchedPrefix = Object.keys(roleRoutes).find((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!matchedPrefix) {
    return NextResponse.next();
  }

  const token = req.cookies.get('access_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  try {
    const payload = jwtDecode<JwtPayload>(token);

    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const requiredRole = roleRoutes[matchedPrefix];
    if (payload.role !== requiredRole) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/login', req.url));
  }
}

export const config = {
  matcher: ['/student/:path*', '/organizer/:path*', '/admin/:path*'],
}