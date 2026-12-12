import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import vercel from '../../vercel.json' with { type: 'json' };

// Preview (used by the end-to-end tests) sends the same security headers as production.
const securityHeaders = Object.fromEntries(
  vercel.headers[0]!.headers.map((header) => [header.key, header.value]),
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Same origin in development as in production: the browser only ever calls /api.
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } },
  preview: { port: 4173, headers: securityHeaders, proxy: { '/api': 'http://localhost:4000' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 15_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      thresholds: { lines: 80, statements: 80, functions: 70, branches: 70 },
    },
  },
});
