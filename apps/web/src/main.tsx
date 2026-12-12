import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Toaster } from 'sonner';
import { z } from 'zod';
import { AppRoutes } from './app/AppRoutes';
import { createQueryClient } from './app/queryClient';
import { AuthProvider } from './features/auth/AuthProvider';
import './styles.css';

// Stops zod compiling validators with `new Function`, which the Content-Security-Policy forbids.
z.config({ jitless: true });

const queryClient = createQueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="bottom-center" toastOptions={{ className: 'font-sans' }} />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
