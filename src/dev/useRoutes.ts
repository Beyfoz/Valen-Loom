import { useEffect, useRef, useState } from 'react';
import type { WorldModule } from '../types';
import type { SearchResult } from '../../scripts/storyTraversal';
import type { Routes } from './model';

type Evidence = Pick<SearchResult, 'routes' | 'expanded' | 'status' | 'bounds' | 'traps' | 'vitals'>;

export function useRoutes(world: WorldModule) {
  const [routes, setRoutes] = useState<Routes>({ [world.startSceneId]: [] });
  const [traps, setTraps] = useState<Evidence['traps']>([]);
  const [evidence, setEvidence] = useState<Pick<Evidence, 'vitals' | 'status'>>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<Worker | null>(null);
  function search(targetScene?: string) {
    pending.current?.terminate();
    setBusy(true);
    setMessage('Поиск путей от начала…');
    try {
      const worker = new Worker(new URL('./route.worker.ts', import.meta.url), { type: 'module' });
      pending.current = worker;
      const finish = (text: string) => {
        worker.terminate();
        if (worker !== pending.current) return;
        pending.current = null;
        setBusy(false);
        setMessage(text);
      };
      worker.onerror = () => finish('Обход недоступен. Прямой переход и ручной маршрут работают.');
      worker.onmessage = ({data}: MessageEvent<Evidence & { error?: string }>) => {
        if (worker !== pending.current) return;
        if (data.error) return finish(data.error);
        setRoutes(old => {
          const merged = { ...old };
          for (const [id, route] of Object.entries(data.routes)) {
            if (!merged[id] || route.length < merged[id].length) merged[id] = route;
          }
          return merged;
        });
        setTraps(old => [...new Map([...old, ...data.traps].map(trap =>
          [trap.scene + ':' + trap.kind, trap])).values()]);
        setEvidence({ vitals:data.vitals, status:data.status });
        const mode = data.status === 'exhaustive' ? 'Завершён в модели' :
          data.status === 'target-found' ? 'Путь найден' : 'Выборочно';
        finish(`${mode} · состояний: ${data.expanded} / ${data.bounds.maxStates} · до ${data.bounds.maxDepth} шагов`);
      };
      worker.postMessage({ worldId: world.id, targetScene });
    } catch {
      setBusy(false);
      setMessage('Worker недоступен. Прямой переход и ручной маршрут работают.');
    }
  }
  // One lab is mounted per world. Never let a stale worker update a new world.
  useEffect(() => {
    search();
    return () => { pending.current?.terminate(); pending.current = null; };
  }, [world]);
  return { routes, busy, message, search, traps, evidence };
}
