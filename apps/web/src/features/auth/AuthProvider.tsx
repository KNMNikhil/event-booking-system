import type { AuthResponse, UserDto } from '@ebs/shared';
import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { UNAUTHORIZED_EVENT } from '../../lib/api/client';
import { sessionStore } from '../../lib/api/session';

interface Auth {
  user: UserDto | null;
  /** True after the user chose to sign out, as opposed to never signing in or expiring. */
  signedOutByChoice: boolean;
  signIn: (session: AuthResponse) => void;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => sessionStore.load()?.user ?? null);

  const [signedOutByChoice, setSignedOutByChoice] = useState(false);

  const signIn = useCallback((session: AuthResponse) => {
    sessionStore.save(session);
    setSignedOutByChoice(false);
    setUser(session.user);
  }, []);

  const endSession = useCallback(() => {
    sessionStore.clear();
    // Cached data belongs to the previous user.
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const signOut = useCallback(() => {
    setSignedOutByChoice(true);
    endSession();
  }, [endSession]);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, endSession);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, endSession);
  }, [endSession]);

  const value = useMemo(
    () => ({ user, signedOutByChoice, signIn, signOut }),
    [user, signedOutByChoice, signIn, signOut],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = use(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider.');
  return auth;
}
