import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

async function buildPreload() {
  try {
    await build({
      entryPoints: [join(rootDir, 'electron/preload.ts')],
      bundle: true,
      platform: 'node',
      target: 'node18',
      outfile: join(rootDir, 'dist-electron/preload.cjs'),
      external: ['electron'],
      format: 'cjs',
      sourcemap: true
    });
    
    console.log('✓ Preload script bundled successfully to preload.cjs');
  } catch (error) {
    console.error('✗ Failed to bundle preload script:', error);
    process.exit(1);
  }
}

buildPreload();
