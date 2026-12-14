import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { WorldModule } from '../types';
import { useGameStore } from '../store/gameStore';
import { getSceneArtUrl, hasReadySceneArt, subscribeToSceneArtManifest } from '../services/sceneArtManifest';

interface GalleryModalProps {
  world: WorldModule;
  unlockedCGs: string[];
  visitedSceneIds?: string[];
  onClose: () => void;
}

type Frame = { url: string; caption: string; title: string };

// The manifest describes installed assets, not discoveries. Only the cover and a
// player's own visited scenes are visible. Reused fallback plates appear once.
export const GalleryModal: React.FC<GalleryModalProps> = ({ world, unlockedCGs, visitedSceneIds, onClose }) => {
  const { unlockedSceneArts, state } = useGameStore();
  const visited = new Set(visitedSceneIds ?? [...state.history, state.currentSceneId]);
  const pictures = new Map<string, Frame>();
  function add(url: string | undefined, title: string, caption: string, preferLabel = false) {
    if (!url) return;
    const key = url.startsWith('/scenes/') ? url.split('?')[0] : url;
    const installed = pictures.get(key);
    if (!installed || preferLabel) pictures.set(key, { url: installed?.url ?? url, title, caption });
  }
  add(world.coverImage, world.title, 'Обложка');
  for (const id of visited) {
    const scene = world.scenes[id];
    if (!scene) continue;
    const frame = unlockedSceneArts.find(image => image.sceneId === id && image.worldId === world.id);
    add(hasReadySceneArt(id) ? getSceneArtUrl(scene, world) : frame?.url || scene.localImage, scene.location, scene.chapterTitle || world.title);
  }
  for (const scene of Object.values(world.scenes)) {
    const cg = scene.cgIllustration;
    if (cg && unlockedCGs.includes(cg.id)) add(cg.url, cg.title, cg.subtitle, true);
  }
  const frames = Array.from(pictures.values());
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const [unavailable, setUnavailable] = useState<string>();
  const [, refreshManifest] = useState(0);
  const previous = useRef<HTMLElement | null>(null);
  const count = frames.length;
  const frame = frames[index] || frames[0];
  const move = (step: number) => setIndex(i => (i + step + count) % count);

  useEffect(() => subscribeToSceneArtManifest(() => refreshManifest(i => i + 1)), []);
  useEffect(() => {
    previous.current = document.activeElement as HTMLElement | null;
    return () => { previous.current?.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (full) setFull(false);
        else onClose();
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopImmediatePropagation();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [full, onClose, count]);

  return (
    <section role="dialog" aria-modal="true" aria-label="Галерея иллюстраций" data-full={full} className="loom-gallery">
      <header>
        <h2>Галерея</h2>
        <button type="button" className="loom-close" autoFocus aria-label={full ? 'К описанию' : 'Закрыть галерею'} onClick={() => full ? setFull(false) : onClose()}>
          {full ? <ArrowLeft /> : <X />}
        </button>
      </header>
      <div className="loom-gallery-view">
        <button type="button" disabled={count < 2} onClick={() => move(-1)} aria-label="Предыдущая иллюстрация">
          <ChevronLeft />
        </button>
        {frame && frame.url === unavailable ? (
          <div className="loom-missing-plate" role="status">
            <p>Не удалось открыть иллюстрацию</p>
            <button type="button" className="loom-quiet" onClick={() => setUnavailable(undefined)}>
              Попробовать ещё раз
            </button>
          </div>
        ) : frame && (
          <button type="button" className="loom-gallery-image" aria-label={full ? 'К описанию' : 'Развернуть иллюстрацию'} onClick={() => setFull(value => !value)}>
            <img key={frame.url} src={frame.url} alt={frame.title} onError={() => setUnavailable(frame.url)} />
          </button>
        )}
        <button type="button" disabled={count < 2} onClick={() => move(1)} aria-label="Следующая иллюстрация">
          <ChevronRight />
        </button>
      </div>
      {frame && !full && (
        <footer aria-live="polite">
          <p>{frame.title}</p>
          <span>{frame.caption} · {Math.min(index + 1, count)} / {count}</span>
          {count < 2 && <span>Следующие иллюстрации откроются по ходу истории</span>}
        </footer>
      )}
    </section>
  );
};
