import type { Item, ItemRarity } from '../types';

export const ITEM_CATEGORY_LABEL: Record<Item['category'], string> = {
  Relic: 'Реликвия',
  Weapon: 'Оружие',
  Key: 'Ключ',
  Consumable: 'Расходуемый предмет',
  Document: 'Документ',
  Curio: 'Диковина',
};

export const ITEM_RARITY_LABEL: Record<ItemRarity, string> = {
  common: 'Обычный предмет',
  uncommon: 'Необычный предмет',
  rare: 'Редкий артефакт',
  relic: 'Древняя реликвия',
};
