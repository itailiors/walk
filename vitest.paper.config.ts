import { defineConfig } from 'vitest/config';

// `npm run paper`: writes docs/PAPER_DAYS.md (7 generated days as printable grids). Not part of check.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['scripts/**/*.paper.ts'],
  },
});
