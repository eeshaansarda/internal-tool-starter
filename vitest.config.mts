import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
      'server-only': resolve(import.meta.dirname, 'tests/support/empty-module.ts')
    }
  },
  test: {
    include: [
      'src/**/*.test.ts',
      'scripts/**/*.test.mts',
      'eslint/**/*.test.mts',
      'tests/unit/**/*.test.ts'
    ],
    testTimeout: 30_000
  }
})
