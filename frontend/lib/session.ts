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
