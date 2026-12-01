import { defineConfig } from 'vitest/config';


export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      provider: 'v8', reporter: ['text', 'html', 'json-summary'],
      include: ['src/components/**/*.{ts,tsx}', 'src/lib/schemas.ts', 'src/lib/permissions.ts', 'src/app/actions.ts'],
      exclude: ['**/*.test.*'],
    },
  },
});
