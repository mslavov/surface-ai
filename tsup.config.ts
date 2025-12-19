import { defineConfig } from 'tsup';

export default defineConfig([
  // Main library builds
  {
    entry: {
      index: 'src/index.ts',
      server: 'src/server.ts',
      schemas: 'src/schemas/index.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: true,
    clean: true,
    external: ['react', 'react-dom', 'next'],
    treeshake: true,
    minify: false,
    sourcemap: true,
  },
  // CLI build
  {
    entry: {
      'cli/index': 'cli/index.ts',
    },
    format: ['cjs'],
    dts: false,
    splitting: false,
    clean: false,
    external: [],
    treeshake: true,
    minify: false,
    sourcemap: false,
    banner: {
      js: '#!/usr/bin/env node',
    },
  },
]);
