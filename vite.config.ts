import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
import { build } from 'esbuild';
import { join } from 'path';

// Custom plugin to build preload script after electron main
function buildPreloadPlugin() {
  return {
    name: 'build-preload',
    closeBundle: async () => {
      await build({
        entryPoints: [join(process.cwd(), 'electron/preload.ts')],
        bundle: true,
        platform: 'node',
        target: 'node18',
        outfile: join(process.cwd(), 'dist-electron/preload.cjs'),
        external: ['electron'],
        format: 'cjs'
      });
      console.log('✓ Preload script bundled');
    }
  };
}

export default defineConfig(({ mode }) => ({
  plugins: mode === 'test' ? [
    react()
  ] : [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron', '@prisma/client', 'prisma']
            }
          },
          plugins: [buildPreloadPlugin()]
        }
      }
    ]),
    renderer()
  ],
  server: {
    port: 5173
  },
  build: {
    outDir: 'dist'
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./tests/setup.ts']
  }
}));
