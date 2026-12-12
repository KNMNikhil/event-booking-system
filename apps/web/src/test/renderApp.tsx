import type { AuthResponse, UserRole } from '@ebs/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../app/AppRoutes';
import { createQueryClient } from '../app/queryClient';
import { AuthProvider } from '../features/auth/AuthProvider';
import { sessionStore } from '../lib/api/session';

export const sessionFor = (role: UserRole = 'user'): AuthResponse => ({
  token: 'jwt',
  user: { id: 'u1', name: 'Asha Rao', email: 'asha@example.com', role },
});

/** Renders the whole app at a URL, optionally already signed in. */
export function renderApp(path = '/', { role }: { role?: UserRole } = {}) {
  if (role) sessionStore.save(sessionFor(role));
  const user = userEvent.setup();
  const view = render(
    <QueryClientProvider client={createQueryClient({ retry: false })}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { user, ...view };
}
