import { CharacterEmotion, GameSaveState, ReactivePage, SceneNode } from '../types';

export interface ParsedSpeaker {
  name: string;
  emotion: CharacterEmotion;
  avatarUrl?: string;
}

/** Stable authored slot. Filtering, insertion and reader pagination must never renumber it. */
export type PageKey = `n${number}` | `r${number}`;

export interface ScenePage {
  sourceKey?: PageKey;
  text: string;
  rawText: string;
  speaker?: ParsedSpeaker;
}

const VALID_EMOTIONS: Record<string, CharacterEmotion> = {
  neutral: 'neutral',
  anxious: 'anxious',
  angry: 'angry',
  smiling: 'smiling',
  pain: 'pain',
};

/**
 * Parses speaker tag at the beginning of a page string:
 * [Имя|emotion] Текст реплики...
 * Supports emotions: neutral | anxious | angry | smiling | pain
 */
export function parseSpeakerTag(
  rawText: string,
  defaultSpeaker?: { name: string; emotion: CharacterEmotion; avatarUrl?: string }
): { text: string; speaker?: ParsedSpeaker } {
  const match = rawText.match(/^\s*\[([^|\]]+)\|([a-zA-Z]+)\]\s*([\s\S]*)$/);
  if (match) {
    const rawName = match[1].trim();
    const rawEmotion = match[2].trim().toLowerCase();
    const cleanText = match[3];
    const emotion: CharacterEmotion = VALID_EMOTIONS[rawEmotion] || 'neutral';
    return {
      text: cleanText,
      speaker: {
        name: rawName,
        emotion,
        avatarUrl: defaultSpeaker?.name === rawName ? defaultSpeaker.avatarUrl : undefined,
      },
    };
  }

  return {
    text: rawText,
    speaker: defaultSpeaker ? { ...defaultSpeaker } : undefined,
  };
}

export type ReactivePageBlock =
  | { kind: 'requiredFlag' | 'forbiddenFlag' | 'item'; id: string }
  | { kind: 'anyFlag'; ids: string[] }
  | { kind: 'minRelationship' | 'maxRelationship'; actual: number; target: number };

/** Find the first blocker without exposing debug strings in the player UI. */
export function getReactivePageBlock(
  page: ReactivePage,
  state: GameSaveState
): ReactivePageBlock | undefined {
  // Required flags
  if (page.requiredFlags && page.requiredFlags.length > 0) {
    for (const flag of page.requiredFlags) {
      if (!state.flags[flag]) return { kind: 'requiredFlag', id: flag };
    }
  }

  // Any flags (at least one must be true)
  if (page.anyFlags && page.anyFlags.length > 0) {
    const hasAny = page.anyFlags.some((f) => !!state.flags[f]);
    if (!hasAny) return { kind: 'anyFlag', ids: page.anyFlags };
  }

  // Forbidden flags
  if (page.forbiddenFlags && page.forbiddenFlags.length > 0) {
    for (const flag of page.forbiddenFlags) {
      if (state.flags[flag]) return { kind: 'forbiddenFlag', id: flag };
    }
  }

  // Single item requirement
  if (page.hasItem) {
    const has = state.inventory.some((i) => i.id === page.hasItem && i.quantity > 0);
    if (!has) return { kind: 'item', id: page.hasItem };
  }

  // Multiple items requirement
  if (page.hasItemsAll && page.hasItemsAll.length > 0) {
    for (const id of page.hasItemsAll) {
      const has = state.inventory.some((i) => i.id === id && i.quantity > 0);
      if (!has) return { kind: 'item', id };
    }
  }

  // Companion relationship checks
  const rel = state.companionRelationship ?? 0;
  if (page.minRelationship !== undefined && rel < page.minRelationship) {
    return { kind: 'minRelationship', actual: rel, target: page.minRelationship };
  }
  if (page.maxRelationship !== undefined && rel > page.maxRelationship) {
    return { kind: 'maxRelationship', actual: rel, target: page.maxRelationship };
  }

  return undefined;
}

export function isReactivePageActive(page: ReactivePage, state: GameSaveState): boolean {
  return getReactivePageBlock(page, state) === undefined;
}

/**
 * Resolves all narrative pages for a scene, inserting active reactive pages
 * and parsing speaker emotion tags on each page.
 */
export function getScenePages(
  scene: SceneNode | undefined,
  state: GameSaveState
): ScenePage[] {
  if (!scene) {
    return [{ text: '...', rawText: '...' }];
  }

  const baseNarrative: { raw: string; sourceKey: PageKey }[] = (scene.narrative ?? [])
    .map((raw, index) => ({ raw, sourceKey: `n${index}` as const }));

  // Retain original positions, including inactive slots and identical lines.
  for (const [index, rp] of (scene.reactivePages ?? []).entries()) {
    if (!isReactivePageActive(rp, state)) continue;
    const page = { raw: rp.text, sourceKey: `r${index}` as const };
    if (typeof rp.at === 'number' && rp.at >= 0 && rp.at <= baseNarrative.length) {
      baseNarrative.splice(rp.at, 0, page);
    } else {
      baseNarrative.push(page);
    }
  }

  if (baseNarrative.length === 0) {
    return [{ text: '...', rawText: '...' }];
  }

  return baseNarrative.map(({ raw, sourceKey }) => {
    const parsed = parseSpeakerTag(raw, scene.activeSpeaker);
    return {
      text: parsed.text,
      rawText: raw,
      sourceKey,
      speaker: parsed.speaker,
    };
  });
}

/**
 * Helper to get the full combined text of a scene's pages
 */
export function getSceneFullText(
  scene: SceneNode | undefined,
  state: GameSaveState
): string {
  return getScenePages(scene, state)
    .map((p) => p.text)
    .join(' ');
}

/**
 * Splits long text chunks into readable pages by sentence boundaries
 * if it exceeds 5 visual lines (~300 characters / 55-60 words).
 */
export function splitTextIntoSentences(text: string, maxChars = 320): string[] {
  if (!text || text.length <= maxChars) {
    return [text];
  }

  const regex = /([^.!?…\n]+[.!?…]+|[^.!?…\n]+$)/g;
  const rawSentences: string[] = [];
  let m: RegExpExecArray | null;

  while ((m = regex.exec(text)) !== null) {
    const s = m[0].trim();
    if (s) rawSentences.push(s);
  }

  if (rawSentences.length <= 1) {
    return [text];
  }

  const chunks: string[] = [];
  let current = '';

  for (const sentence of rawSentences) {
    if (!current) {
      current = sentence;
    } else if ((current + ' ' + sentence).length <= maxChars) {
      current += ' ' + sentence;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks.length > 0 ? chunks : [text];
}
