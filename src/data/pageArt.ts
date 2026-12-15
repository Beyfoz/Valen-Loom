import type { PageKey } from '../engine/pages';

/**
 * Keyed by declared source slot, not the ordinal printed by the reader:
 * n0 = narrative[0], r0 = reactivePages[0]. A beat does NOT unlock a CG,
 * change a save or become a neighbour preload. No implicit carry to the next
 * page: explicitly list both slots for a continuous shot.
 *
 * A cue is a verbatim fragment in the intended reader chunk. Missing/edited
 * cues fall back to the scene and fail build validation. For later reveals the
 * default is to wait for the typewriter; "page" is for a shot at the cut.
 */
export interface PageArt {
  readonly src: `/story-art/${string}.webp`;
  readonly alt: string;
  readonly cue: string;
  readonly reveal?: 'page' | 'cue';
}

export type PageArtMap = Readonly<Record<string, Readonly<Partial<Record<PageKey, PageArt>>>>>;

const badge = {
  src: '/story-art/vespera-league-badge.webp',
  alt: 'Вивьен указывает на латунную стрелку в кольце на тёмно-синем воротнике.',
  reveal: 'page',
} as const;

export const PAGE_ART: PageArtMap = {
  vesp_workshop_scene: {
    n8: { ...badge, cue: 'Вивьен подносит палец к воротнику' },
    n9: { ...badge, cue: 'Мы из Лиги Свободных Стрелок' },
  },
};

export function getPageArt(
  sceneId: string,
  key: PageKey | undefined,
  chunk: string,
  visible: string = chunk,
  registry: PageArtMap = PAGE_ART,
): PageArt | undefined {
  const shot = key && registry[sceneId]?.[key];
  if (!shot?.cue || !chunk.includes(shot.cue)) return;
  if (shot.reveal === 'page' || (chunk.startsWith(visible) && visible.includes(shot.cue))) return shot;
}
