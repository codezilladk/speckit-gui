import { defineConfig } from 'tsup';

export default defineConfig([
  // CLI build with shebang - clean only its own output subdirectory
  {
    entry: {
      'cli/index': 'src/cli/index.ts',
    },
    format: ['esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false, // Don't clean - vite builds client to dist/client first
    outDir: 'dist',
    target: 'node18',
    shims: true,
    banner: {
      js: '#!/usr/bin/env node',
    },
  },
  // Server and library build without shebang
  {
    entry: {
      'server/index': 'src/server/index.ts',
      index: 'src/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false,
    outDir: 'dist',
    target: 'node18',
    shims: true,
    external: ['react', 'react-dom'],
  },
]);
