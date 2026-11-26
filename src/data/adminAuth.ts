export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Administrator' | 'Store Manager';
  avatar?: string;
  loginTime: string;
}

// High-entropy obscured multi-segment route (no /admin shortcut exposed)
export const ADMIN_SECRET_PATH = '/dtdqq826-bmvxnm/2hvu8rn7j4/ajf6qevj-eff96khp';
export const ADMIN_AUTOFILL_PASSWORD = 'Aaram#Admin@2026!';

const AUTH_STORAGE_KEY = 'aaram_admin_session_v2';
const AUTH_TOKEN_KEY = 'aaram_admin_token_v2';

export function getAdminSession(): AdminUser | null {
  if (typeof window === 'undefined') return null;
  try {
    localStorage.removeItem('aaram_admin_session_v1');
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!raw || !token) return null;
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  window.dispatchEvent(new CustomEvent('aaram_admin_auth_changed', { detail: null }));
}

export async function loginAdminWithPassword(password: string): Promise<AdminUser> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.token || !data?.user) {
    throw new Error(data?.error || 'Invalid password. Please try again.');
  }

  localStorage.setItem(AUTH_TOKEN_KEY, data.token);
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
  window.dispatchEvent(new CustomEvent('aaram_admin_auth_changed', { detail: data.user }));
  return data.user as AdminUser;
}

export async function verifyAdminSession(): Promise<AdminUser | null> {
  const token = getAdminToken();
  if (!token) {
    clearAdminSession();
    return null;
  }
  try {
    const res = await fetch('/api/admin/session', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearAdminSession();
      return null;
    }
    const data = await res.json();
    if (data?.user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data.user));
      return data.user as AdminUser;
    }
    clearAdminSession();
    return null;
  } catch {
    return getAdminSession();
  }
}

export async function logoutAdmin(): Promise<void> {
  const token = getAdminToken();
  if (token) {
    fetch('/api/admin/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  clearAdminSession();
}
