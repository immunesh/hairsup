import { API_URL } from './config';

// Only paths on this site are accepted as a place to return to, so a crafted
// ?next= link cannot send someone elsewhere after they sign in.
function safePath(path: string | null): string {
  return path && /^\/(?![\/\\])/.test(path) ? path : '/';
}

/** Address of the sign-in page that brings the visitor back to `next`. */
export function loginUrl(next?: string): string {
  const path =
    next ?? (typeof window === 'undefined' ? '/' : window.location.pathname + window.location.search);
  return path === '/' ? '/login' : `/login?next=${encodeURIComponent(path)}`;
}

/** Where to go once signed in: the page that asked for it, or the home page. */
export function afterLoginPath(): string {
  return safePath(new URLSearchParams(window.location.search).get('next'));
}

async function requestNewTokens(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (res.ok) {
      const { data } = await res.json();
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      return data.accessToken;
    }
  } catch {
    return null;
  }
  // Another tab may have used this refresh token first and stored new ones.
  return localStorage.getItem('refreshToken') !== refreshToken ? localStorage.getItem('accessToken') : null;
}

let refreshing: Promise<string | null> | null = null;

/**
 * Gets a new access token, or null if the visitor has to sign in again.
 *
 * A refresh token works once. When the access token runs out, a page's
 * requests all fail together, so they share one refresh: if each sent its own,
 * the first would succeed and the rest would wipe the session it had renewed.
 */
export function refreshSession(): Promise<string | null> {
  refreshing ??= requestNewTokens().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Ends the session and opens the home page.
 *
 * The page is loaded afresh rather than routed to: that empties the cart and
 * wishlist held in memory, and keeps a signed-in page's own guard from sending
 * the visitor to the sign-in page first.
 */
export function signOut(): void {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  if (refreshToken) {
    fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ refreshToken }),
    }).catch(() => {});
  }
  ['hairsup-auth', 'accessToken', 'refreshToken', 'role', 'userId', 'adminToken', 'admin', 'token'].forEach(
    (key) => localStorage.removeItem(key)
  );
  window.location.assign('/');
}
