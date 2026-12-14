import { WORLDS } from '../worlds';
import { searchWorld } from '../../scripts/storyTraversal';

self.onmessage = ({ data }: MessageEvent<{ worldId: string; targetScene?: string }>) => {
  const { worldId, targetScene } = data;
  try {
    const { routes, status, expanded, traps, bounds, vitals } = searchWorld(WORLDS[worldId], {
      maxStates: targetScene ? 4000 : 500, maxDepth: 65, targetScene,
    });
    self.postMessage({ routes, status, expanded, traps, bounds, vitals });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Поиск недоступен' });
  }
};
