import type { GameSaveState, SceneHotspot } from '../types';

type Explorer = Pick<GameSaveState, 'inventory' | 'flags' | 'hotspotsStatus'>;

// Missing prerequisites must not reveal the object, its reward, or its skill check.
export function isHotspotVisible(spot: SceneHotspot, state: Explorer): boolean {
  return (!spot.requiredFlag || state.flags?.[spot.requiredFlag] === true)
    && (!spot.requiredItem || state.inventory.some(i => i.id === spot.requiredItem && i.quantity > 0));
}

export function canInspectHotspot(spot: SceneHotspot, state: Explorer): boolean {
  const status = state.hotspotsStatus?.[spot.id];
  return status !== 'found' && status !== 'failed' && isHotspotVisible(spot, state);
}
