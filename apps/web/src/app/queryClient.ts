import { QueryClient } from '@tanstack/react-query';

export const createQueryClient = (options: { retry?: boolean } = {}) =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: options.retry === false ? false : 1, staleTime: 15_000 },
    },
  });
