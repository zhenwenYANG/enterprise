import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      passWithNoTests: true,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json-summary', 'cobertura'],
        include: ['src/app/**/*.{ts,tsx}'],
        exclude: ['src/app/components/ui/**', 'src/**/*.test.*'],
      },
    },
  }),
)
