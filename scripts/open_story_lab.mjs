import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';

const base = 'http://127.0.0.1:3001/';
for (let remaining = 120; remaining > 0; remaining--) {
  try {
    const response = await fetch(new URL('@vite/client', base), { signal: AbortSignal.timeout(600) });
    if (response.ok && response.headers.get('content-type')?.includes('javascript')) {
      spawn('explorer.exe', [base + '?debug=1'], { detached: true, stdio: 'ignore' })
        .on('error', () => console.log('Open the Story Lab at ' + base + '?debug=1'))
        .unref();
      break;
    }
  } catch { /* the local Vite server is still starting */ }
  await setTimeout(250);
  if (remaining === 1) console.log('Open the Story Lab at ' + base + '?debug=1 when the server is ready.');
}
