import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Generator, remix and audio tests do real work; shared CI runners can be several
    // times slower than a laptop, so the default 5 s would flake.
    testTimeout: 30_000,
  },
});
