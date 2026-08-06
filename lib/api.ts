const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

const TOKEN_KEY = 'holder_admin_token';
const ADMIN_KEY = 'holder_admin_user';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredAdmin(): { email: string; fullName: string } | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(ADMIN_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? 'Sign-in failed');
  }
  if (body.user.role !== 'admin') {
    throw new ApiError(403, 'This account does not have admin access');
  }
  localStorage.setItem(TOKEN_KEY, body.accessToken);
  localStorage.setItem(
    ADMIN_KEY,
    JSON.stringify({ email: body.user.email, fullName: body.user.fullName }),
  );
  return body.user;
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (res.status === 401 || res.status === 403) {
    const body = await res.json().catch(() => ({}));
    // Expired token or revoked access: back to sign-in.
    if (typeof window !== 'undefined' && res.status === 401) {
      clearSession();
      window.location.href = '/login';
    }
    throw new ApiError(res.status, body.message ?? 'Not authorized');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? `Request failed (${res.status})`);
  }
  return body as T;
}
