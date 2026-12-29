import { API_URL } from './config';
import { loginUrl } from './session';

/**
 * fetch() for admin pages, sent as the signed-in admin.
 *
 * Creating, changing and deleting products, categories and hero slides, and
 * uploading images, all need a signed-in account on the backend. The access
 * token lasts 15 minutes, so when it has run out a new one is fetched and the
 * request is sent once more; if that fails, the admin signs in again.
 */
export async function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const send = () => {
    const headers = new Headers(init.headers);
    const token = localStorage.getItem('accessToken');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(url, { ...init, headers });
  };

  const res = await send();
  if (res.status !== 401) return res;

  if (await refreshTokens()) return send();

  window.location.href = loginUrl();
  return res;
}

async function refreshTokens(): Promise<boolean> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const { data } = await res.json();
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return true;
  } catch {
    return false;
  }
}
