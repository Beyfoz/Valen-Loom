import { getLocalStorage } from '../services/browserStorage';
import { commitHotspotRoll } from './choiceRolls';
import { passesCheck } from './skillCheck';
import {
  WorldModule,
  SceneChoice,
  GameSaveState,
  Item,
  SceneNode,
  SceneHotspot,
  ChapterSnapshot,
} from '../types';
import { WORLDS } from '../worlds';
import { isSaveObject, SAVE_FILE_LIMIT, validateSavePayload } from './saveValidation';

// Reuse native ICU formatting when replaying thousands of story transitions.
const chronicleTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });

export const SAVE_SCHEMA_VERSION = 3;

// A carried keepsake is the same object encountered in the next cycle, not
// another copy. This does not change ordinary inventory stacking or charges.
function grantInventoryItem(inventory: Item[], item: Item, keepsakeId?: string): boolean {
  const index = inventory.findIndex(existing => existing.id === item.id);
  if (index < 0) {
    inventory.push({ ...item });
    return true;
  }
  const existing = inventory[index];
  if (keepsakeId === item.id && item.category !== 'Consumable') {
    if (existing.quantity !== 1) inventory[index] = { ...existing, quantity: 1 };
    return false;
  }
  inventory[index] = { ...existing, quantity: existing.quantity + (item.quantity || 1) };
  return true;
}

export interface ChoiceAvailability {
  allowed: boolean;
  reason?: string;
}

// Cached world item name registry to avoid re-scanning scenes on every choice check
const worldItemRegistryCache = new Map<string, Map<string, string>>();

export function getWorldItemRegistry(world: WorldModule): Map<string, string> {
  const existing = worldItemRegistryCache.get(world.id);
  if (existing) return existing;

  const registry = new Map<string, string>();

  // 1. Initial inventory
  if (world.initialInventory) {
    for (const item of world.initialInventory) {
      if (item?.id && item?.name) registry.set(item.id, item.name);
    }
  }

  // 2. All scenes: choices (effect, skillCheck passEffect/failEffect) and hotspots (rewardItem)
  if (world.scenes) {
    for (const scene of Object.values(world.scenes)) {
      if (!scene) continue;

      if (scene.choices) {
        for (const choice of scene.choices) {
          if (choice.effect?.itemsAdded) {
            for (const item of choice.effect.itemsAdded) {
              if (item?.id && item?.name) registry.set(item.id, item.name);
            }
          }
          if (choice.skillCheck?.passEffect?.itemsAdded) {
            for (const item of choice.skillCheck.passEffect.itemsAdded) {
              if (item?.id && item?.name) registry.set(item.id, item.name);
            }
          }
          if (choice.skillCheck?.failEffect?.itemsAdded) {
            for (const item of choice.skillCheck.failEffect.itemsAdded) {
              if (item?.id && item?.name) registry.set(item.id, item.name);
            }
          }
        }
      }

      if (scene.hotspots) {
        for (const hotspot of scene.hotspots) {
          if (hotspot.rewardItem?.id && hotspot.rewardItem?.name) {
            registry.set(hotspot.rewardItem.id, hotspot.rewardItem.name);
          }
        }
      }
    }
  }

  worldItemRegistryCache.set(world.id, registry);
  return registry;
}

export function getItemHumanName(
  itemId: string,
  world: WorldModule,
  inventory?: Item[]
): string {
  if (inventory) {
    const found = inventory.find((i) => i.id === itemId);
    if (found?.name) return found.name;
  }
  const registry = getWorldItemRegistry(world);
  const registered = registry.get(itemId);
  if (registered) return registered;

  const knownFallbackItems: Record<string, string> = {
    'item-commander-blade': 'Клинок Командора Вальдемара',
    'item-anchor-shard': 'Осколок Звёздного Якоря',
    'item-chronometer': 'Астральный Хронометр',
    'item-celestial-compass': 'Небесный Компас',
    'item-void-lantern': 'Фонарь Пустоты',
    'item-depth-map': 'Карта Глубин',
    'item-salt-amulet': 'Соляной Оберег',
    'item-steam-core': 'Медное Паровое Ядро',
    'item-cipher-lens': 'Шифровальная Линза',
    'item-copper-key': 'Медный Ключ Шестерней',
  };
  if (knownFallbackItems[itemId]) {
    return knownFallbackItems[itemId];
  }

  const cleaned = itemId.replace(/^item[-_]/i, '').replace(/[-_]/g, ' ');
  return cleaned || 'неизвестный предмет';
}

export function canMakeChoice(
  choice: SceneChoice,
  state: GameSaveState,
  world: WorldModule
): ChoiceAvailability {
  const cond = choice.condition;
  if (!cond) return { allowed: true };

  // 1. Single item requirement
  if (cond.hasItem) {
    const has = state.inventory.some((i) => i.id === cond.hasItem && i.quantity > 0);
    if (!has) {
      const name = getItemHumanName(cond.hasItem, world, state.inventory);
      return { allowed: false, reason: `Требуется: ${name}` };
    }
  }

  // 2. Multiple items requirement
  if (cond.hasItemsAll && cond.hasItemsAll.length > 0) {
    const missingNames: string[] = [];
    for (const requiredId of cond.hasItemsAll) {
      const has = state.inventory.some((i) => i.id === requiredId && i.quantity > 0);
      if (!has) {
        missingNames.push(getItemHumanName(requiredId, world, state.inventory));
      }
    }
    if (missingNames.length > 0) {
      return { allowed: false, reason: `Требуется: ${missingNames.join(', ')}` };
    }
  }

  // 3. Health check
  if (cond.minHealth !== undefined && state.stats.health < cond.minHealth) {
    return {
      allowed: false,
      reason: `Слишком мало здоровья (${state.stats.health}/${cond.minHealth})`,
    };
  }

  // 4. Sanity check
  if (cond.minSanity !== undefined && state.stats.sanity < cond.minSanity) {
    return {
      allowed: false,
      reason: `Рассудок слишком слаб (${state.stats.sanity}/${cond.minSanity})`,
    };
  }

  // 5. Companion Relationship check
  if (cond.minRelationship !== undefined && (state.companionRelationship || 0) < cond.minRelationship) {
    return {
      allowed: false,
      reason: `Требуется доверие спутника (${state.companionRelationship || 0}/${cond.minRelationship})`,
    };
  }

  // 6. Required flags
  if (cond.requiredFlags && cond.requiredFlags.length > 0) {
    for (const flag of cond.requiredFlags) {
      if (!state.flags[flag]) {
        return {
          allowed: false,
          reason: cond.customReason || 'Нужно событие, которого ещё не было',
        };
      }
    }
  }

  // 6b. Any flags (at least one must be true)
  if (cond.anyFlags && cond.anyFlags.length > 0) {
    const hasAny = cond.anyFlags.some((flag) => !!state.flags[flag]);
    if (!hasAny) {
      return {
        allowed: false,
        reason: cond.customReason || 'Нужно событие, которого ещё не было',
      };
    }
  }

  // 7. Forbidden flags
  if (cond.forbiddenFlags && cond.forbiddenFlags.length > 0) {
    for (const flag of cond.forbiddenFlags) {
      if (state.flags[flag]) {
        return {
          allowed: false,
          reason: cond.customReason || 'Этот путь уже закрыт',
        };
      }
    }
  }

  return { allowed: true };
}

export interface ChoiceOutcomeSummary {
  itemsAcquired: Item[];
  itemsConsumed: string[];
  questUpdates: string[];
  customNotification?: string;
  healthDeltaTotal: number;
  sanityDeltaTotal: number;
  companionDelta?: { name: string; delta: number; toast?: string };
}

export function applyChoice(
  world: WorldModule,
  choice: SceneChoice,
  currentState: GameSaveState
): {
  nextState: GameSaveState;
  notifications: string[];
  screenShake: boolean;
  outcomeSummary: ChoiceOutcomeSummary;
} {
  const notifications: string[] = [];
  let screenShake = false;
  let healthDeltaTotal = 0;
  let sanityDeltaTotal = 0;
  let companionDelta: { name: string; delta: number; toast?: string } | undefined = undefined;
  const itemsAcquired: Item[] = [];
  const itemsConsumed: string[] = [];
  const questUpdates: string[] = [];
  let customNotification: string | undefined = undefined;

  const newStats = { ...currentState.stats };
  const newFlags = { ...currentState.flags };
  let newInventory = [...currentState.inventory];
  let newRelationship = currentState.companionRelationship || 0;
  const newUnlockedEndings = [...(currentState.unlockedEndings || [])];
  const newUnlockedCGs = [...(currentState.unlockedCGs || [])];

  const newQuests = currentState.quests.map((q) => ({
    ...q,
    subQuests: q.subQuests.map((sq) => ({ ...sq })),
  }));

  const effect = choice.effect;

  if (effect) {
    if (effect.screenShake) {
      screenShake = true;
    }

    if (effect.notification) {
      notifications.push(effect.notification);
      customNotification = effect.notification;
    }

    // Companion relationship delta
    if (effect.relationshipDelta) {
      newRelationship = Math.max(-10, Math.min(10, newRelationship + effect.relationshipDelta));
      const deltaSign = effect.relationshipDelta > 0 ? `+${effect.relationshipDelta}` : `${effect.relationshipDelta}`;
      const toastText =
        effect.companionToast ||
        `${world.initialCompanion.name} запоминает это (${deltaSign})`;
      notifications.push(toastText);
      companionDelta = {
        name: world.initialCompanion.name,
        delta: effect.relationshipDelta,
        toast: effect.companionToast,
      };
    }

    // Health delta
    if (effect.healthDelta) {
      const prevHp = newStats.health;
      newStats.health = Math.max(0, Math.min(newStats.maxHealth, newStats.health + effect.healthDelta));
      const diff = newStats.health - prevHp;
      healthDeltaTotal += diff;
      if (diff < 0) {
        screenShake = true;
        notifications.push(`Потеряно здоровье: ${diff} HP`);
      } else if (diff > 0) {
        notifications.push(`Восстановлено здоровье: +${diff} HP`);
      }
    }

    // Sanity delta
    if (effect.sanityDelta) {
      const prevSanity = newStats.sanity;
      newStats.sanity = Math.max(0, Math.min(newStats.maxSanity, newStats.sanity + effect.sanityDelta));
      const diff = newStats.sanity - prevSanity;
      sanityDeltaTotal += diff;
      if (diff < 0) {
        notifications.push(`Утрата рассудка: ${diff}`);
      } else if (diff > 0) {
        notifications.push(`Укрепление рассудка: +${diff}`);
      }
    }

    // Flags
    if (effect.flagsSet) {
      for (const f of effect.flagsSet) {
        newFlags[f] = true;
      }
    }
    if (effect.flagsUnset) {
      for (const f of effect.flagsUnset) {
        delete newFlags[f];
      }
    }

    // Items added
    if (effect.itemsAdded && effect.itemsAdded.length > 0) {
      for (const added of effect.itemsAdded) {
        if (grantInventoryItem(newInventory, added, currentState.newGamePlusRelicId)) {
          itemsAcquired.push({ ...added });
          notifications.push(`Получен предмет: ${added.name}`);
        }
      }
    }

    // Items removed
    if (effect.itemsRemoved && effect.itemsRemoved.length > 0) {
      for (const removedId of effect.itemsRemoved) {
        const existingIdx = newInventory.findIndex((i) => i.id === removedId);
        if (existingIdx >= 0) {
          const item = newInventory[existingIdx];
          if (item.quantity > 1) {
            newInventory[existingIdx] = { ...item, quantity: item.quantity - 1 };
          } else {
            newInventory = newInventory.filter((i) => i.id !== removedId);
          }
          itemsConsumed.push(item.name);
          notifications.push(`Израсходован предмет: ${item.name}`);
        }
      }
    }

    // Quest update
    if (effect.questUpdate) {
      const { questId, subQuestId, status, newJournal } = effect.questUpdate;
      const quest = newQuests.find((q) => q.id === questId);
      if (quest) {
        if (subQuestId) {
          const sub = quest.subQuests.find((sq) => sq.id === subQuestId);
          if (sub) {
            sub.status = status;
            const updateMsg = `Задача ${status === 'completed' ? 'выполнена' : 'обновлена'}: ${sub.text}`;
            questUpdates.push(updateMsg);
            notifications.push(`Задача обновлена: ${sub.text} (${status === 'completed' ? 'Выполнена' : status})`);
          }
        }
        if (newJournal) {
          quest.journalEntry = newJournal;
        }
        const allDone = quest.subQuests.every((sq) => sq.status === 'completed');
        if (allDone) {
          quest.status = 'completed';
          const questDoneMsg = `Задание выполнено: ${quest.title}!`;
          questUpdates.push(questDoneMsg);
          notifications.push(questDoneMsg);
        }
      }
    }
  }

  // Determine target scene (including check for game over deaths)
  let targetSceneId = choice.targetSceneId;
  if (!targetSceneId || !world.scenes[targetSceneId]) {
    targetSceneId = currentState.currentSceneId || world.startSceneId;
  }

  if (newStats.health <= 0) {
    const defeatHpSceneId = Object.keys(world.scenes).find(
      (id) => world.scenes[id].endingType === 'defeat_health'
    );
    if (defeatHpSceneId) {
      targetSceneId = defeatHpSceneId;
      notifications.push('Здоровье упало до нуля! Вас настигает гибель...');
    }
  } else if (newStats.sanity <= 0) {
    const defeatSanitySceneId = Object.keys(world.scenes).find(
      (id) => world.scenes[id].endingType === 'defeat_sanity'
    );
    if (defeatSanitySceneId) {
      targetSceneId = defeatSanitySceneId;
      notifications.push('Рассудок полностью угас! Безумие поглощает разум...');
    }
  }

  const targetScene: SceneNode | undefined = world.scenes[targetSceneId];

  // Register Ending if target scene is an ending
  if (targetScene?.isEnding) {
    if (!newUnlockedEndings.includes(targetSceneId)) {
      newUnlockedEndings.push(targetSceneId);
    }
    const isDefeatEnding =
      targetScene.endingType === 'defeat_health' || targetScene.endingType === 'defeat_sanity';
    if (!isDefeatEnding) {
      for (const quest of newQuests) {
        if (quest.status === 'active') {
          for (const sq of quest.subQuests) {
            if (sq.status === 'active') {
              sq.status = 'completed';
            }
          }
          quest.status = 'completed';
          const questDoneMsg = `Задание выполнено: ${quest.title}!`;
          if (!questUpdates.includes(questDoneMsg)) {
            questUpdates.push(questDoneMsg);
          }
        }
      }
    }
  }

  // Register CG if target scene has a CG illustration
  if (targetScene?.cgIllustration && !newUnlockedCGs.includes(targetScene.cgIllustration.id)) {
    newUnlockedCGs.push(targetScene.cgIllustration.id);
  }

  const newHistory = [...currentState.history, targetSceneId];
  const newChronicleLog = [
    ...currentState.chronicleLog,
    {
      sceneId: targetSceneId,
      chapterTitle: targetScene?.chapterTitle || 'Сцена',
      location: targetScene?.location || world.title,
      choiceText: choice.text,
      choiceTag: choice.tag,
      companionChange: effect?.relationshipDelta
        ? { companionName: world.initialCompanion.name, delta: effect.relationshipDelta }
        : undefined,
      timestamp: chronicleTime.format(Date.now()),
    },
  ];

  const newSnapshots: Record<string, ChapterSnapshot> = { ...(currentState.chapterSnapshots || {}) };

  // A branch may enter via another explicitly authored door. Keep the actual first
  // arrival, even when the player later visits the nominal start of this chapter.
  if (world.chapters && world.chapters.length > 0) {
    const enteredChapter = world.chapters.find((c) => c.startSceneId === targetSceneId)
      ?? world.chapters.find((c) => c.alternateStartSceneIds?.includes(targetSceneId));
    if (enteredChapter && !newSnapshots[enteredChapter.id]) {
      newSnapshots[enteredChapter.id] = {
        sceneId: targetSceneId,
        stats: { ...newStats },
        attributes: { ...currentState.attributes },
        companionRelationship: newRelationship,
        inventory: newInventory.map((i) => ({ ...i })),
        quests: newQuests.map((q) => ({
          ...q,
          subQuests: q.subQuests.map((sq) => ({ ...sq })),
        })),
        flags: { ...newFlags },
        hotspotsStatus: { ...(currentState.hotspotsStatus || {}) },
        historyLength: newHistory.length,
        chronicleLogLength: newChronicleLog.length,
        eventLog: [...(currentState.eventLog || [])],
        notifiedCodexEntryIds: [...(currentState.notifiedCodexEntryIds || [])],
        readCodexEntryIds: [...(currentState.readCodexEntryIds || [])],
        timestamp: Date.now(),
      };
    }
  }

  const nextState: GameSaveState = {
    ...currentState,
    schemaVersion: SAVE_SCHEMA_VERSION,
    currentSceneId: targetSceneId,
    stats: newStats,
    companionRelationship: newRelationship,
    inventory: newInventory,
    quests: newQuests,
    flags: newFlags,
    history: newHistory,
    chronicleLog: newChronicleLog,
    chapterSnapshots: newSnapshots,
    unlockedEndings: newUnlockedEndings,
    unlockedCGs: newUnlockedCGs,
    savedAt: Date.now(),
  };

  const outcomeSummary: ChoiceOutcomeSummary = {
    itemsAcquired,
    itemsConsumed,
    questUpdates,
    customNotification,
    healthDeltaTotal,
    sanityDeltaTotal,
    companionDelta,
  };

  return { nextState, notifications, screenShake, outcomeSummary };
}

export function useItemDirectly(
  world: WorldModule,
  itemId: string,
  currentState: GameSaveState
): {
  nextState: GameSaveState;
  notification: string;
} {
  const item = currentState.inventory.find((i) => i.id === itemId);
  if (!item || !item.usable) {
    return { nextState: currentState, notification: 'Этот предмет нельзя использовать из сумы.' };
  }

  // Story items without useAction (e.g. relic-whistle)
  if (!item.useAction) {
    return { nextState: currentState, notification: 'Этот предмет предназначен только для осмотра или контекстных действий.' };
  }

  // Check 0 charges
  if (item.charges !== undefined && item.charges <= 0) {
    return { nextState: currentState, notification: 'Предмет истощён и не имеет зарядов.' };
  }

  const action = item.useAction;
  const currentScene = world.scenes[currentState.currentSceneId];

  // Contextual check: required by a choice or hotspot in this scene
  const isRequiredByChoice = currentScene?.choices?.some(
    (c) => c.condition?.hasItem === item.id || c.condition?.hasItemsAll?.includes(item.id)
  );
  const isRequiredByHotspot = currentScene?.hotspots?.some((h) => h.requiredItem === item.id);
  const inApplicable = Boolean(action.applicableInScenes?.includes(currentState.currentSceneId));
  const isContextuallyNeeded = isRequiredByChoice || isRequiredByHotspot || inApplicable;

  const isHealing = Boolean((action.healthDelta && action.healthDelta > 0) || (action.sanityDelta && action.sanityDelta > 0));
  const hasDirectEffect = Boolean(
    (action.healthDelta && action.healthDelta !== 0) ||
    (action.sanityDelta && action.sanityDelta !== 0) ||
    (action.targetSceneId && world.scenes[action.targetSceneId])
  );

  // Guard choice-triggered relics with no direct stat/scene effect so charges are never wasted
  if (!hasDirectEffect) {
    return {
      nextState: currentState,
      notification: isContextuallyNeeded
        ? 'Эта реликвия применяется через соответствующий вариант выбора в сцене.'
        : 'Здесь этому предмету нет применения.',
    };
  }

  // If item has no healing effect and is not applicable/needed in this scene:
  if (!isHealing && !isContextuallyNeeded) {
    return {
      nextState: currentState,
      notification: 'Здесь этому предмету нет применения.',
    };
  }

  const newStats = { ...currentState.stats };
  let newInventory = [...currentState.inventory];
  let notification = action.description;

  if (action.healthDelta) {
    const prev = newStats.health;
    newStats.health = Math.max(0, Math.min(newStats.maxHealth, newStats.health + action.healthDelta));
    const delta = newStats.health - prev;
    if (delta !== 0) {
      notification += ` (${delta > 0 ? `+${delta}` : delta} HP)`;
    }
  }

  if (action.sanityDelta) {
    const prev = newStats.sanity;
    newStats.sanity = Math.max(0, Math.min(newStats.maxSanity, newStats.sanity + action.sanityDelta));
    const delta = newStats.sanity - prev;
    if (delta !== 0) {
      notification += ` (${delta > 0 ? `+${delta}` : delta} Рассудок)`;
    }
  }

  const nextSceneId = action.targetSceneId && world.scenes[action.targetSceneId]
    ? action.targetSceneId
    : currentState.currentSceneId;
  // A contextual choice and an inventory action are separate. No charge is
  // spent unless this specific action actually alters stats or changes scene.
  if (nextSceneId === currentState.currentSceneId &&
      newStats.health === currentState.stats.health &&
      newStats.sanity === currentState.stats.sanity) {
    return { nextState: currentState, notification: isHealing
      ? 'Этот предмет сейчас не восстановит здоровье или рассудок. Заряд сохранён.'
      : 'Этот предмет здесь ничего не меняет.' };
  }

  if (item.charges !== undefined && item.charges > 0) {
    const updatedCharges = item.charges - 1;
    newInventory = newInventory.map((i) =>
      i.id === itemId ? { ...i, charges: updatedCharges } : i
    );
    notification += ` (Осталось зарядов: ${updatedCharges})`;
  } else if (action.consumedOnUse) {
    if (item.quantity > 1) {
      newInventory = newInventory.map((i) =>
        i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    } else {
      newInventory = newInventory.filter((i) => i.id !== itemId);
    }
  }

  const nextState: GameSaveState = {
    ...currentState,
    currentSceneId: nextSceneId,
    stats: newStats,
    inventory: newInventory,
    savedAt: Date.now(),
  };

  return { nextState, notification };
}

export function inspectSceneHotspot(
  hotspot: SceneHotspot,
  currentState: GameSaveState,
  forcedRoll?: number
): {
  nextState: GameSaveState;
  success: boolean;
  message: string;
} {
  if (currentState.hotspotsStatus?.[hotspot.id] === 'failed') {
    return {
      nextState: currentState,
      success: false,
      message: 'Повторить эту проверку уже нельзя.',
    };
  }

  // Guard against duplicate inspection of already-found hotspots
  if (currentState.hotspotsStatus?.[hotspot.id] === 'found') {
    return {
      nextState: currentState,
      success: false,
      message: 'Этот тайник уже исследован.',
    };
  }

  const newFlags = { ...currentState.flags };
  const newHotspots = { ...(currentState.hotspotsStatus || {}) };
  let newInventory = [...currentState.inventory];
  const newStats = { ...currentState.stats };

  // Check required flag
  if (hotspot.requiredFlag && !newFlags[hotspot.requiredFlag]) {
    newHotspots[hotspot.id] = 'inspected';
    return {
      nextState: { ...currentState, hotspotsStatus: newHotspots },
      success: false,
      message: hotspot.failText || 'Условия для исследования этого ориентира ещё не выполнены.',
    };
  }

  // Check required item
  if (hotspot.requiredItem) {
    const has = newInventory.some((i) => i.id === hotspot.requiredItem && i.quantity > 0);
    if (!has) {
      newHotspots[hotspot.id] = 'inspected';
      return {
        nextState: { ...currentState, hotspotsStatus: newHotspots },
        success: false,
        message: hotspot.failText || 'Требуется специальный предмет для вскрытия тайника.',
      };
    }
  }

  // Check attribute skill roll (d20 + D&D modifier vs DC)
  if (hotspot.check) {
    const attrVal = currentState.attributes?.[hotspot.check.attribute] ?? 10;
    const mod = Math.floor((attrVal - 10) / 2);
    const committed = commitHotspotRoll(currentState, hotspot, forcedRoll);
    currentState = committed.state;
    const roll = committed.roll;
    const total = roll + mod;
    if (!passesCheck(hotspot.check, currentState.attributes, roll)) {
      newHotspots[hotspot.id] = 'failed';
      const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
      return {
        nextState: { ...currentState, hotspotsStatus: newHotspots, savedAt: Date.now() },
        success: false,
        message:
          hotspot.failText ||
          `Проверка не удалась (бросок d20: ${roll}${modStr} = ${total}, нужно КС ${hotspot.check.dc}). Второй попытки нет.`,
      };
    }
  }

  const itemAlreadyCarried = hotspot.rewardItem
    ? !grantInventoryItem(newInventory, hotspot.rewardItem, currentState.newGamePlusRelicId)
    : false;

  if (hotspot.rewardFlag) {
    newFlags[hotspot.rewardFlag] = true;
  }

  if (hotspot.rewardSanity) {
    newStats.sanity = Math.max(0, Math.min(newStats.maxSanity, newStats.sanity + hotspot.rewardSanity));
  }

  if (hotspot.rewardHealth) {
    newStats.health = Math.max(0, Math.min(newStats.maxHealth, newStats.health + hotspot.rewardHealth));
  }

  newHotspots[hotspot.id] = 'found';

  const nextState: GameSaveState = {
    ...currentState,
    stats: newStats,
    flags: newFlags,
    inventory: newInventory,
    hotspotsStatus: newHotspots,
    savedAt: Date.now(),
  };

  return {
    nextState,
    success: true,
    message: itemAlreadyCarried ? `«${hotspot.rewardItem?.name}» уже с тобой из прошлого прохождения.` : hotspot.foundText,
  };
}

export function createInitialState(world: WorldModule): GameSaveState {
  const startScene = world.scenes[world.startSceneId];
  const initialSnapshots: Record<string, ChapterSnapshot> = {};

  // If world has chapters, record initial snapshot for the starting chapter
  if (world.chapters && world.chapters.length > 0) {
    const firstChapter = world.chapters.find((c) => c.startSceneId === world.startSceneId) || world.chapters[0];
    if (firstChapter) {
      initialSnapshots[firstChapter.id] = {
        sceneId: world.startSceneId,
        stats: { ...world.initialStats },
        attributes: world.initialAttributes || { strength: 12, intellect: 12, perception: 12, charisma: 12 },
        companionRelationship: 0,
        inventory: world.initialInventory.map((i) => ({ ...i })),
        quests: world.initialQuests.map((q) => ({
          ...q,
          subQuests: q.subQuests.map((sq) => ({ ...sq })),
        })),
        flags: {},
        hotspotsStatus: {},
        historyLength: 1,
        chronicleLogLength: 1,
        timestamp: Date.now(),
      };
    }
  }

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    worldId: world.id,
    currentSceneId: world.startSceneId,
    stats: { ...world.initialStats },
    attributes: world.initialAttributes || { strength: 12, intellect: 12, perception: 12, charisma: 12 },
    companionRelationship: 0,
    inventory: world.initialInventory.map((i) => ({ ...i })),
    quests: world.initialQuests.map((q) => ({
      ...q,
      subQuests: q.subQuests.map((sq) => ({ ...sq })),
    })),
    flags: {},
    hotspotsStatus: {},
    history: [world.startSceneId],
    chronicleLog: [
      {
        sceneId: world.startSceneId,
        chapterTitle: startScene?.chapterTitle || 'Начало',
        location: startScene?.location || world.title,
        choiceText: 'Начало путешествия',
        timestamp: chronicleTime.format(Date.now()),
      },
    ],
    chapterSnapshots: initialSnapshots,
    unlockedEndings: [],
    unlockedCGs: [],
    savedAt: Date.now(),
  };
}

// Backwards-compatible save migration (supports v1, v2 -> v3)
export function migrateSaveState(raw: any, world: WorldModule): GameSaveState {
  validateSavePayload(raw as unknown, world, SAVE_SCHEMA_VERSION);

  const initial = createInitialState(world);

  // The old starting comet described a late reveal as an established fact.
  // Refresh only its two prose fields in saved copies (including snapshots):
  // quantity, charges, usage and the presence/absence of the relic are gameplay.
  const comet = world.id === 'astral' && initial.inventory.find(item => item.id === 'relic-comet-shard');
  const refreshInventory = (items: Item[]) => comet
    ? items.map(item => item.id === comet.id
      ? { ...item, description: comet.description, loreNote: comet.loreNote }
      : item)
    : items;
  const inventory = refreshInventory(raw.inventory ?? initial.inventory);
  const snapshots: Record<string, ChapterSnapshot> = { ...raw.chapterSnapshots };
  if (comet) {
    for (const [id, snapshot] of Object.entries(snapshots)) {
      snapshots[id] = { ...snapshot, inventory: refreshInventory(snapshot.inventory) };
    }
  }

  const validSceneId =
    raw.currentSceneId && world.scenes[raw.currentSceneId]
      ? raw.currentSceneId
      : world.startSceneId;

  // If already version 3
  if (raw.schemaVersion === SAVE_SCHEMA_VERSION) {
    return {
      ...initial,
      ...raw,
      worldId: world.id,
      currentSceneId: validSceneId,
      stats: { ...initial.stats, ...(raw.stats || {}) },
      attributes: { ...initial.attributes, ...(raw.attributes || {}) },
      inventory,
      quests: Array.isArray(raw.quests) ? raw.quests : initial.quests,
      flags: raw.flags || {},
      hotspotsStatus: raw.hotspotsStatus || {},
      history: Array.isArray(raw.history) ? raw.history : initial.history,
      chronicleLog: Array.isArray(raw.chronicleLog) ? raw.chronicleLog : initial.chronicleLog,
      chapterSnapshots: raw.chapterSnapshots ? snapshots : initial.chapterSnapshots || {},
      unlockedEndings: Array.isArray(raw.unlockedEndings) ? raw.unlockedEndings : [],
      unlockedCGs: Array.isArray(raw.unlockedCGs) ? raw.unlockedCGs : [],
      companionRelationship: typeof raw.companionRelationship === 'number' ? raw.companionRelationship : 0,
    };
  }

  // V1 or V2 to V3 migration: initialize empty chapterSnapshots or seed start chapter
  const existingHistory = Array.isArray(raw.history) ? raw.history : [raw.currentSceneId || world.startSceneId];
  const existingChronicle = Array.isArray(raw.chronicleLog)
    ? raw.chronicleLog.map((c: any) => ({
        sceneId: c.sceneId || 'scene',
        chapterTitle: c.chapterTitle || 'Сцена',
        location: c.location || world.title,
        choiceText: c.choiceText,
        timestamp: c.timestamp || 'Ранее',
      }))
    : initial.chronicleLog;

  const migratedSnapshots = snapshots;
  if (world.chapters && world.chapters.length > 0 && Object.keys(migratedSnapshots).length === 0 &&
    raw.currentSceneId === world.startSceneId && existingHistory.length <= 1) {
    const firstChapter = world.chapters[0];
    migratedSnapshots[firstChapter.id] = {
      sceneId: firstChapter.startSceneId,
      stats: { ...initial.stats, ...(raw.stats || {}) },
      attributes: { ...initial.attributes, ...(raw.attributes || {}) },
      companionRelationship: typeof raw.companionRelationship === 'number' ? raw.companionRelationship : 0,
      inventory,
      quests: Array.isArray(raw.quests) ? raw.quests : initial.quests,
      flags: raw.flags || {},
      hotspotsStatus: raw.hotspotsStatus || {},
      historyLength: 1,
      chronicleLogLength: 1,
      timestamp: raw.savedAt || Date.now(),
    };
  }

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    worldId: world.id,
    currentSceneId: validSceneId,
    stats: { ...initial.stats, ...(raw.stats || {}) },
    attributes: world.initialAttributes || { strength: 12, intellect: 12, perception: 12, charisma: 12 },
    companionRelationship: typeof raw.companionRelationship === 'number' ? raw.companionRelationship : 0,
    inventory,
    quests: Array.isArray(raw.quests) ? raw.quests : initial.quests,
    flags: raw.flags || {},
    hotspotsStatus: raw.hotspotsStatus || {},
    history: existingHistory,
    chronicleLog: existingChronicle,
    chapterSnapshots: migratedSnapshots,
    unlockedEndings: Array.isArray(raw.unlockedEndings) ? raw.unlockedEndings : [],
    unlockedCGs: Array.isArray(raw.unlockedCGs) ? raw.unlockedCGs : [],
    savedAt: raw.savedAt || Date.now(),
  };
}

export const SAVE_STORAGE_KEY_PREFIX = 'vaelen_loom_save_';
const observedSaves = new Map<string, string | null>();
const unreadableSaves = new Map<string, string>();
const saveIssues = new Map<string, 'invalid' | 'conflict' | 'unavailable'>();

export function getSaveIssue(worldId: string) { return saveIssues.get(worldId); }

export function getUnreadableSave(worldId: string) {
  return unreadableSaves.get(worldId) ?? null;
}

export function archiveUnreadableSave(state: GameSaveState): boolean {
  const { worldId } = state;
  try {
    const key = `${SAVE_STORAGE_KEY_PREFIX}${worldId}`;
    const original = unreadableSaves.get(worldId);
    if (!original || original !== observedSaves.get(worldId) || original !== localStorage.getItem(key)) return false;
    const archiveKey = `vaelen_loom_recovery_${worldId}_${Date.now()}`;
    localStorage.setItem(archiveKey, original);
    if (localStorage.getItem(archiveKey) !== original) return false;
    if (localStorage.getItem(key) !== original) return false;
    const serialized = JSON.stringify(state);
    if (serialized.length > SAVE_FILE_LIMIT) return false;
    localStorage.setItem(key, serialized);
    observedSaves.set(worldId, serialized);
    unreadableSaves.delete(worldId);
    saveIssues.delete(worldId);
    return true;
  } catch {
    return false;
  }
}

function readBoundedSave(data: string): unknown {
  if (data.length > SAVE_FILE_LIMIT) throw new Error('Save file too large');
  return JSON.parse(data);
}

export function loadSaveSlot(worldId: string): GameSaveState | null {
  if (!Object.hasOwn(WORLDS, worldId)) return null;
  let data: string | null = null;
  try {
    const storage = getLocalStorage();
    if (!storage) {
      if (typeof window !== 'undefined') saveIssues.set(worldId, 'unavailable');
      return null;
    }
    data = storage.getItem(`${SAVE_STORAGE_KEY_PREFIX}${worldId}`);
    if (!observedSaves.has(worldId)) observedSaves.set(worldId, data);
    return data ? migrateSaveState(readBoundedSave(data), WORLDS[worldId]) : null;
  } catch {
    if (data) unreadableSaves.set(worldId, data);
    saveIssues.set(worldId, data ? 'invalid' : 'unavailable');
    return null;
  }
}

export function writeSaveSlot(state: GameSaveState): void {
  const { worldId } = state;
  try {
    const storage = getLocalStorage();
    if (!storage) {
      if (typeof window !== 'undefined') saveIssues.set(worldId, 'unavailable');
      return;
    }
    const key = `${SAVE_STORAGE_KEY_PREFIX}${worldId}`;
    const current = storage.getItem(key);
    if (!observedSaves.has(worldId)) loadSaveSlot(worldId);
    if (observedSaves.get(worldId) !== current) {
      // Do not replace progress written elsewhere by a stale tab.
      saveIssues.set(worldId, 'conflict');
      return;
    }
    if (current !== null && unreadableSaves.get(worldId) === current) {
      // The originals remain downloadable, including future schema versions.
      // Keep them in their original slot until the user exports a copy.
      saveIssues.set(worldId, 'invalid');
      return;
    }
    const serialized = JSON.stringify(state);
    if (serialized.length > SAVE_FILE_LIMIT) {
      saveIssues.set(worldId, 'unavailable');
      return;
    }
    storage.setItem(key, serialized);
    observedSaves.set(worldId, serialized);
    saveIssues.delete(worldId);
  } catch {
    saveIssues.set(worldId, 'unavailable');
  }
}

export const BEFORE_ROLLBACK_SLOT_PREFIX = 'vaelen_loom_before_rollback_';

export function saveBeforeRollbackSlot(worldId: string, state: GameSaveState, chapterNumber: string): boolean {
  try {
    const storage = getLocalStorage();
    if (!storage) return false;
    const payload = JSON.stringify({ state, chapterNumber, savedAt: Date.now() });
    if (payload.length > SAVE_FILE_LIMIT) return false;
    const key = `${BEFORE_ROLLBACK_SLOT_PREFIX}${worldId}`;
    storage.setItem(key, payload);
    return storage.getItem(key) === payload;
  } catch {
    return false;
  }
}

export function loadBeforeRollbackSlot(
  worldId: string
): { state: GameSaveState; chapterNumber: string; savedAt: number } | null {
  if (!Object.hasOwn(WORLDS, worldId)) return null;
  try {
    const raw = getLocalStorage()?.getItem(`${BEFORE_ROLLBACK_SLOT_PREFIX}${worldId}`);
    if (!raw) return null;
    const parsed = readBoundedSave(raw);
    if (!isSaveObject(parsed)) return null;
    return {
      state: migrateSaveState(parsed.state, WORLDS[worldId]),
      chapterNumber: typeof parsed.chapterNumber === 'string' ? parsed.chapterNumber : '',
      savedAt: typeof parsed.savedAt === 'number' && Number.isFinite(parsed.savedAt) ? parsed.savedAt : Date.now(),
    };
  } catch {
    // An unreadable backup is not deleted and never replaces an active save.
    return null;
  }
}

/**
 * Rolls back the game state to the snapshot of the requested chapter.
 * - Trims history and chronicleLog to the length at snapshot time
 * - Preserves unlockedEndings and unlockedCGs
 * - Removes snapshots of chapters that follow the target chapter in the sequence
 * - Automatically saves a backup in 'До отката' slot
 */
export function rollbackToChapterSnapshot(
  world: WorldModule,
  targetChapterId: string,
  currentState: GameSaveState
): { nextState: GameSaveState; success: boolean; message?: string } {
  const snapshots = currentState.chapterSnapshots || {};
  const snapshot = snapshots[targetChapterId];

  const targetChapter = world.chapters?.find((c) => c.id === targetChapterId);
  if (!targetChapter) {
    return { nextState: currentState, success: false, message: 'Глава не найдена в текущем мире.' };
  }

  if (!snapshot) {
    return { nextState: currentState, success: false, message: 'Снимок этой главы ещё не был записан.' };
  }

  // 1. Auto-save current state before rollback
  const backupSaved = saveBeforeRollbackSlot(world.id, currentState, targetChapter.number);
  if (!backupSaved && typeof window !== 'undefined') {
    saveIssues.set(world.id, 'unavailable');
    return { nextState: currentState, success: false,
      message: 'Не удалось сохранить копию до отката. Сначала скачайте текущее сохранение.' };
  }

  // 2. Identify chapters to keep in snapshots: keep targetChapter and preceding chapters only
  const chapterList = world.chapters || [];
  const targetIndex = chapterList.findIndex((c) => c.id === targetChapterId);
  const remainingSnapshots: Record<string, ChapterSnapshot> = {};

  chapterList.forEach((c, idx) => {
    if (idx <= targetIndex && snapshots[c.id]) {
      remainingSnapshots[c.id] = { ...snapshots[c.id] };
    }
  });

  // 3. Trim history and chronicleLog
  const trimmedHistory = currentState.history.slice(0, Math.max(1, snapshot.historyLength || 1));
  const trimmedChronicle = currentState.chronicleLog.slice(0, Math.max(1, snapshot.chronicleLogLength || 1));

  // 4. Construct restored state
  const nextState: GameSaveState = {
    ...currentState,
    schemaVersion: SAVE_SCHEMA_VERSION,
    currentSceneId: snapshot.sceneId,
    stats: { ...snapshot.stats },
    attributes: { ...snapshot.attributes },
    companionRelationship: snapshot.companionRelationship,
    inventory: snapshot.inventory.map((i) => ({ ...i })),
    quests: snapshot.quests.map((q) => ({
      ...q,
      subQuests: q.subQuests.map((sq) => ({ ...sq })),
    })),
    flags: { ...snapshot.flags },
    hotspotsStatus: { ...snapshot.hotspotsStatus },
    history: trimmedHistory,
    chronicleLog: trimmedChronicle,
    eventLog: [...(snapshot.eventLog || [])],
    notifiedCodexEntryIds: [...(snapshot.notifiedCodexEntryIds || [])],
    readCodexEntryIds: [...(snapshot.readCodexEntryIds || [])],
    chapterSnapshots: remainingSnapshots,
    unlockedEndings: Array.from(new Set([...(currentState.unlockedEndings || [])])),
    unlockedCGs: Array.from(new Set([...(currentState.unlockedCGs || [])])),
    savedAt: Date.now(),
  };

  return { nextState, success: true };
}

export function exportSaveAsJson(state: GameSaveState): void {
  const str = JSON.stringify(state, null, 2);
  const blob = new Blob([str], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vaelen_loom_${state.worldId}_v${SAVE_SCHEMA_VERSION}_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importSaveFromJson(jsonString: string): GameSaveState | null {
  try {
    const parsed = readBoundedSave(jsonString);
    if (isSaveObject(parsed) && typeof parsed.worldId === 'string' &&
      Object.hasOwn(WORLDS, parsed.worldId)) {
      return migrateSaveState(parsed, WORLDS[parsed.worldId]);
    }
  } catch {
    return null;
  }
  return null;
}
