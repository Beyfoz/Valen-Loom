import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { getWorld } from '../worlds';
import { artQueue } from '../ai/artQueue';
import { getSceneArtUrl } from '../services/sceneArtManifest';
import { ProceduralCanvas } from './ProceduralCanvas';

interface BackgroundCrossfadeProps {
  currentUrl: string;
  worldTitle?: string;
  isArtLoading?: boolean;
  artFailedNotice?: string | null;
}

type FramePair = { shown?: string; behind?: string; noPlate?: boolean };

export const BackgroundCrossfade: React.FC<BackgroundCrossfadeProps> = ({
  currentUrl, worldTitle, isArtLoading, artFailedNotice,
}) => {
  const { worldId, state } = useGameStore();
  const world = getWorld(worldId);
  const scene = world.scenes[state.currentSceneId];
  const readyUrl = getSceneArtUrl(scene, world);
  const [images, setImages] = useState<FramePair>({});

  // Keep the preceding image visible until a replacement is decoded. Each URL is
  // tried at most once per scene change. A broken image must not start a paid job.
  useEffect(() => {
    let cancelled = false;
    const queue = [...new Set([currentUrl, readyUrl, scene?.localImage, world.coverImage])].filter(Boolean);
    const load = async () => {
      for (const url of queue) {
        if (!url || cancelled) continue;
        const image = new Image();
        image.src = url;
        try {
          await image.decode();
        } catch {
          if (cancelled) return;
          artQueue.removeCachedImage(url);
          continue;
        }
        if (cancelled) return;
        setImages(previous => previous.shown === url ? previous : { shown: url, behind: previous.shown });
        return;
      }
      if (!cancelled) setImages({ noPlate: true });
    };
    void load();
    return () => { cancelled = true; };
  }, [world.coverImage, currentUrl, readyUrl, scene?.localImage, scene?.id]);

  useEffect(() => {
    if (!images.behind) return;
    const timeout = window.setTimeout(() => setImages(pair => ({ ...pair, behind: undefined })), 470);
    return () => window.clearTimeout(timeout);
  }, [images.shown, images.behind]);

  return (
    <div className="loom-backdrop" data-scene={scene?.id}>
      {images.noPlate && <ProceduralCanvas world={world} />}
      {images.behind && (
        <img key={images.behind} src={images.behind} alt="" data-printed={images.behind.startsWith('/images/preset_world_')} />
      )}
      {images.shown && (
        <img
          key={images.shown}
          src={images.shown}
          alt={worldTitle || ''}
          className={images.behind ? 'loom-crossfade' : undefined}
          data-printed={images.shown.startsWith('/images/preset_world_')}
        />
      )}
      {isArtLoading && <span className="loom-art-note" role="status">Загрузка иллюстрации…</span>}
      {artFailedNotice && !isArtLoading && <span className="loom-art-note" role="status">{artFailedNotice}</span>}
    </div>
  );
};
