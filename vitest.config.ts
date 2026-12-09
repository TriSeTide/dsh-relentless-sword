import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { standardDecoratorPlugin } from './vitest.shared.ts'

// Standalone package: this is its own workspace, so the harness root is the
// package directory itself. Dependencies resolve through node_modules to the
// published @deepseek-ai/* builds — the same artifact plane a consumer loads.
// The decorator plugin is required because `@Remote` is a standard decorator
// that Vite's default parser does not accept.
const packageRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  root: import.meta.dirname,
  plugins: [standardDecoratorPlugin()],
  server: { fs: { allow: [packageRoot] } },
  test: {
    include: ['tests/**/*.spec.ts'],
    maxWorkers: 1,
    fileParallelism: false,
  },
})
