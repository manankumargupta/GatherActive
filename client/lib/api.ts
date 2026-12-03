// In production, use relative URLs so requests go through Vercel's /api rewrite
// and cookies stay on the same domain. In development, call the backend directly.
const API_URL =
  process.env.NODE_ENV === 'production'
    ? ''
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Endpoints where a 401 means "bad credentials", not "expired session".
const NO_REFRESH_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
];

// One shared in-flight refresh, so several simultaneous 401s trigger a single refresh call.
let refreshPromise: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
  allowRefresh = true,
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (res.status === 401 && allowRefresh && !NO_REFRESH_PATHS.includes(path)) {
    if (await refreshSession()) {
      return apiFetch<T>(path, options, false);
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: `Request failed with status ${res.status}` }));
    throw new Error(error.message || `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return {} as T;
  }

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  return res.text() as unknown as T;
}