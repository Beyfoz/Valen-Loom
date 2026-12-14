import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { getItemIllustration, getLocalItemPlate } from '../src/ui/itemIllustrations';

test('Shipped artifact paintings replace saved SVG placeholders without changing the saved item', async () => {
  const old = 'data:image/svg+xml;utf8,%3Csvg%2F%3E';
  const plates = new Set<string>();
  for (const [id, file] of Object.entries({
    'relic-lantern': 'item-tide-lantern.webp',
    'relic-comet-shard': 'item-comet-shard.webp',
    'relic-whistle': 'item-vane-whistle.webp',
  })) {
    const item = Object.freeze({ id, illustrationUrl: old, quantity: 1 });
    const plate = '/items/' + file;
    assert.equal(getLocalItemPlate(id), plate);
    assert.equal(getItemIllustration(item), plate);
    assert.equal(item.illustrationUrl, old);
    assert.equal(item.quantity, 1);
    const bytes = await readFile(new URL('../public' + plate, import.meta.url));
    assert(!plates.has(bytes.toString('base64')));
    plates.add(bytes.toString('base64'));
    const { format, width, height } = await sharp(bytes).metadata();
    assert.deepEqual([format, width, height], ['webp', 480, 480]);
  }
  const custom = '/images/custom.webp';
  assert.equal(getItemIllustration({ id: 'foreign-item', illustrationUrl: custom }), custom);
});
