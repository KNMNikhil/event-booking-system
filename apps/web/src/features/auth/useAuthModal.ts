import { useSearchParams } from 'react-router';

export type AuthMode = 'login' | 'register';

/**
 * The sign-in window is part of the address (`?auth=login`), so it can be linked to and the page
 * behind it stays put.
 */
export function useAuthModal() {
  const [params, setParams] = useSearchParams();
  const value = params.get('auth');
  const mode: AuthMode | null = value === 'login' || value === 'register' ? value : null;

  const set = (next: AuthMode | null) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next) updated.set('auth', next);
        else {
          updated.delete('auth');
          updated.delete('next');
        }
        return updated;
      },
      { replace: true },
    );

  /** A link to the other form that keeps the rest of the address. */
  const linkTo = (next: AuthMode) => {
    const updated = new URLSearchParams(params);
    updated.set('auth', next);
    return { search: updated.toString() };
  };

  return { mode, next: params.get('next'), open: set, close: () => set(null), linkTo };
}
