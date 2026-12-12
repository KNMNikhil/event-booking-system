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
  signIn: (session: AuthResponse) => void;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => sessionStore.load()?.user ?? null);

  const signIn = useCallback((session: AuthResponse) => {
    sessionStore.save(session);
    setUser(session.user);
  }, []);

  const signOut = useCallback(() => {
    sessionStore.clear();
    // Cached data belongs to the previous user.
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, signOut);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, signOut);
  }, [signOut]);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = use(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider.');
  return auth;
}
