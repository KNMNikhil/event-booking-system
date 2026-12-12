import type { AuthResponse } from '@ebs/shared';

const KEY = 'ebs.session';

/**
 * The signed-in session, kept in localStorage so a refresh does not sign the user out.
 * Any script on the page can read it, so the site sends a strict Content-Security-Policy.
 */
export const sessionStore = {
  load(): AuthResponse | null {
    try {
      const value = localStorage.getItem(KEY);
      return value ? (JSON.parse(value) as AuthResponse) : null;
    } catch {
      return null;
    }
  },
  save: (session: AuthResponse) => localStorage.setItem(KEY, JSON.stringify(session)),
  clear: () => localStorage.removeItem(KEY),
};
