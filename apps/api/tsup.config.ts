import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/vercel.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node24',
  // The shared package ships TypeScript source, so it has to be compiled into the bundle.
  noExternal: ['@ebs/shared'],
  clean: true,
});
