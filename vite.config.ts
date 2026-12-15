import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

function offlineBundle(): Plugin {
  let out = '';
  async function allFiles(directory: string, prefix = ''): Promise<string[]> {
    const entries = await readdir(directory, { withFileTypes: true });
    const nested = await Promise.all(entries.map(entry => {
      const rel = prefix + entry.name;
      if (entry.isDirectory()) return allFiles(join(directory, entry.name), rel + '/');
      return [rel];
    }));
    return nested.flat();
  }
  return {
    name: 'vaelen-packaged-offline',
    apply: 'build',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const files = (await allFiles(out)).filter(name =>
        name === 'index.html' || name === 'manifest.json' ||
        /^(assets|images|scenes|story-art|fonts|icons|items)\//.test(name) && !name.endsWith('.map')
      ).sort();
      const worker = await readFile(new URL('./scripts/service-worker.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(worker);
      for (const file of files) {
        hash.update(file).update(await readFile(join(out, file)));
      }
      const source = worker
        .replace('__VAELEN_REVISION__', JSON.stringify(hash.digest('hex').slice(0, 16)))
        .replace('__VAELEN_FILES__', JSON.stringify(files.map(file => '/' + file)));
      await writeFile(join(out, 'sw.js'), source);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), offlineBundle()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('.', import.meta.url)),
      },
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react/jsx-runtime',
        'react-dom',
        'react-dom/client',
        'zustand',
        'lucide-react',
        'canvas-confetti',
      ],
    },
    build: {
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (
                id.includes('/node_modules/react/') ||
                id.includes('/node_modules/react-dom/') ||
                id.includes('/node_modules/scheduler/')
              ) {
                return 'vendor-react';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('motion')) {
                return 'vendor-motion';
              }
              return 'vendor-core';
            }
            if (id.includes('src/worlds/vaelen')) {
              return 'world-vaelen';
            }
            if (id.includes('src/worlds/vespera')) {
              return 'world-vespera';
            }
            if (id.includes('src/worlds/astral')) {
              return 'world-astral';
            }
          },
        },
      },
    },
  };
});
