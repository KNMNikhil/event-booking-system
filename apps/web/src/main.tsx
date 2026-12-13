import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Toaster } from 'sonner';
import { z } from 'zod';
import { AppRoutes } from './app/AppRoutes';
import { createQueryClient } from './app/queryClient';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AuthProvider } from './features/auth/AuthProvider';
import './styles.css';

// Stops zod compiling validators with `new Function`, which the Content-Security-Policy forbids.
z.config({ jitless: true });

const queryClient = createQueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter useTransitions={false}>
        <AuthProvider>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
          <Toaster
            position="bottom-center"
            toastOptions={{
              className: 'font-sans',
              style: {
                background: 'var(--color-surface)',
                color: 'var(--color-ink)',
                borderColor: 'var(--color-line)',
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
