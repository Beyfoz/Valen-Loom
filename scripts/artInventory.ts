// Run from the repository root: node --import tsx scripts/artInventory.ts [--check]
// Deliberately walks the merged story packs, not the superseded source entries.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { WORLD_LIST } from '../src/worlds';
import { ITEM_ILLUSTRATIONS } from '../src/ui/itemIllustrations';
import { SHARED_SCENE_ART } from '../src/services/sceneArtManifest';

const inventoryPath = 'docs/art/INVENTORY.json';
const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex');
const manifest = JSON.parse(readFileSync('public/scenes/manifest.json', 'utf8'));
const records = manifest.scenes ?? manifest;
const ready = new Set<string>(Array.isArray(records) ? records : Object.keys(records));
const firstPlates = new Set([
  'v_prologue_salt_vault', 'v_prologue_crossing', 'v_causeway_entrance',
  'v_gate_echo_oyvin', 'v_cloister_mara', 'v_abyssal_chasm', 'v_astrolabe_dais',
  'vesp_workshop_scene', 'vesp_inquisitor_chamber', 'vesp_cathedral_dais',
  'astral_prologue_harbor', 'astral_gates_leviathan', 'astral_beacon_dais',
]);
const issues: string[] = [];
const sceneIds = new Set<string>();
const worlds = WORLD_LIST.map(world => {
  const scenes = Object.values(world.scenes).map(scene => {
    sceneIds.add(scene.id);
    const plate = scene.localImage || world.coverImage;
    if (!plate || !existsSync('public' + plate)) issues.push('Missing plate: ' + scene.id);
    const path = '/scenes/' + scene.id + '.webp';
    const available = ready.has(scene.id) && existsSync('public' + path);
    const shared = SHARED_SCENE_ART[scene.id];
    if (ready.has(scene.id) && !available) issues.push('Manifest has no file: ' + path);
    const cg = scene.cgIllustration?.url;
    if (cg?.startsWith('/') && !existsSync('public' + cg)) issues.push('Missing gallery image: ' + scene.id);
    return {
      id: scene.id, location: scene.location, fallback: plate, cg,
      dedicated: available ? path : null,
      shared: !available && shared ? '/scenes/' + shared + '.webp' : undefined,
      priority: firstPlates.has(scene.id) ? 'first' : scene.isEnding ? 'ending' : 'sequence',
    };
  });
  return { id: world.id, start: world.startSceneId, cover: world.coverImage, sceneCount: scenes.length, scenes };
});

for (const key of ready) if (!sceneIds.has(key)) issues.push('Unused manifest entry: ' + key);
for (const [consumer, source] of Object.entries(SHARED_SCENE_ART)) {
  if (!sceneIds.has(consumer) || !ready.has(source) || !existsSync('public/scenes/' + source + '.webp'))
    issues.push('Missing shared plate source: ' + consumer + ' -> ' + source);
}
const plates = readdirSync('public/images').filter(f => f.endsWith('.webp')).sort().map(file => {
  const name = '/images/' + file;
  const bytes = readFileSync('public' + name);
  const twin = 'src/assets' + name;
  return { file: name, bytes: bytes.length, sha256: digest(bytes),
    mirror: existsSync(twin) && digest(readFileSync(twin)) === digest(bytes) ? twin : null,
    referencedAsFallback: worlds.flatMap(w => w.scenes).filter(s => s.fallback === name).length,
  };
});
const pages = worlds.flatMap(w => w.scenes);
const illustrated = (dir: 'scenes' | 'items') => readdirSync('public/' + dir).filter(name => name.endsWith('.webp')).sort().map(file => {
  const name = '/' + dir + '/' + file;
  const bytes = readFileSync('public' + name);
  const id = file.slice(0, -5);
  if (dir === 'scenes' && !ready.has(id)) issues.push('Scene plate not registered: ' + name);
  if (dir === 'items' && !Object.values(ITEM_ILLUSTRATIONS).includes(name))
    issues.push('Unlinked item plate: ' + name);
  // All original plates are WebP, in one of the three standard encodings.
  const tag = bytes.toString('ascii', 12, 16);
  const dimensions = tag === 'VP8X'
    ? [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    : tag === 'VP8 '
      ? [bytes.readUInt16LE(26) & 16383, bytes.readUInt16LE(28) & 16383]
      : tag === 'VP8L'
        ? [(bytes.readUInt32LE(21) & 16383) + 1, (bytes.readUInt32LE(21) >> 14 & 16383) + 1]
        : [];
  if (!dimensions.length || !dimensions[0] || !dimensions[1] || bytes.toString('ascii', 8, 12) !== 'WEBP')
    issues.push('Invalid WebP: ' + name);
  return { file: name, bytes: bytes.length, sha256: digest(bytes), dimensions,
    version: dir === 'items' ? undefined : Array.isArray(records) ? 1 : records[id] ?? null };
});
const scenePlates = illustrated('scenes');
const itemPlates = illustrated('items');
const allRaster = [...plates, ...scenePlates, ...itemPlates];
for (const [id, file] of Object.entries(ITEM_ILLUSTRATIONS)) {
  if (file.startsWith('/items/') && !itemPlates.some(p => p.file === file)) issues.push('Missing item plate: ' + id);
}
const distinct = new Set(allRaster.map(p => p.sha256));
if (distinct.size !== allRaster.length)
  issues.push('Duplicate illustration. Share a reference rather than copying the same file.');
const summary = {
  scenes: pages.length, readyFiles: pages.filter(s => s.dedicated).length,
  sharedScenes: pages.filter(s => s.shared).length,
  uniqueFallbacks: new Set(pages.map(s => s.fallback)).size,
  itemFiles: itemPlates.length, rasterFiles: allRaster.length, rasterBytes: allRaster.reduce((n, p) => n + p.bytes, 0),
  cgScenes: pages.filter(s => s.cg).length, reusedCg: pages.filter(s => s.cg && s.cg === s.fallback).length,
};
const vectorItemKeys = Object.entries(ITEM_ILLUSTRATIONS).filter(([, path]) => path.startsWith('data:image/svg')).map(([id]) => id).sort();
const contents = JSON.stringify({ summary, plates, scenePlates, itemPlates, worlds, vectorItemKeys, issues }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(inventoryPath, 'utf8') !== contents) issues.push('Inventory changed; regenerate and review.');
} else writeFileSync(inventoryPath, contents);
console.log(summary);
if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
