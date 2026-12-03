import { NextRequest, NextResponse } from 'next/server';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

// Pages that need one specific role.
const roleRoutes: Record<string, string> = {
  '/student': 'STUDENT',
  '/organizer': 'ORGANIZER',
  '/admin': 'ADMIN',
};

// Pages that need any logged-in user.
const authOnlyRoutes = ['/events', '/teams', '/notifications'];

const roleHome: Record<string, string> = {
  STUDENT: '/student',
  ORGANIZER: '/organizer',
  ADMIN: '/admin',
};

function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(prefix + '/');
}

function readPayload(token: string | undefined): JwtPayload | null {
  if (!token) return null;
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

function isLive(payload: JwtPayload | null): payload is JwtPayload {
  return payload !== null && payload.exp * 1000 > Date.now();
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const rolePrefix = Object.keys(roleRoutes).find((prefix) =>
    matchesPrefix(pathname, prefix),
  );
  const authOnly = !rolePrefix && authOnlyRoutes.some((p) => matchesPrefix(pathname, p));

  if (!rolePrefix && !authOnly) {
    return NextResponse.next();
  }

  // This is a routing convenience, not the security boundary: the API verifies
  // every token's signature. Decoding is enough to decide where to send the user.
  const access = readPayload(req.cookies.get('access_token')?.value);
  const refresh = readPayload(req.cookies.get('refresh_token')?.value);

  // A valid access token wins. Otherwise a valid refresh token lets the page load,
  // and the first API call renews the session in the background (see lib/api.ts).
  const session = isLive(access) ? access : isLive(refresh) ? refresh : null;

  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (rolePrefix && session.role !== roleRoutes[rolePrefix]) {
    return NextResponse.redirect(new URL(roleHome[session.role] ?? '/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/student/:path*',
    '/organizer/:path*',
    '/admin/:path*',
    '/events/:path*',
    '/teams/:path*',
    '/notifications/:path*',
  ],
};