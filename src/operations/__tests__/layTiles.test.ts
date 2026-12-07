import { expect, test } from 'vitest';

import { layTiles } from '../layTiles.ts';

test('each 4x4 tile is independently levelled onto 16 grey steps', () => {
  const values = Array.from({ length: 64 }, (_, i) => (i * 5 + 2) % 64);
  const rows: string[] = [];
  for (let row = 0; row < 8; row++) {
    rows.push(values.slice(row * 8, (row + 1) * 8).join(' '));
  }
  const image = testUtils.createGreyImage(rows.join('\n'));

  const result = layTiles(image, { tile: 4 });

  expect(result).toMatchImageData(`
    0 34 68 85 85 119 153 170
    170 187 204 221 255 0 17 34
    102 119 136 153 187 204 221 238
    238 255 17 51 51 68 102 136
    119 153 187 204 204 238 0 17
    17 34 51 68 102 119 136 153
    221 238 255 0 34 51 68 85
    85 102 136 170 170 187 221 255
  `);
});

test('a single tile spans the full value range', () => {
  const image = testUtils.createGreyImage(`
    10 20 30
    40 50 60
    70 80 90
  `);

  const result = layTiles(image, { tile: 3 });

  expect(result).toMatchImageData(`
    0 32 64
    96 128 159
    191 223 255
  `);
});

test('duplicate values share the same rank', () => {
  const image = testUtils.createGreyImage(`
    5 5 9
    1 9 5
    1 1 9
  `);

  const result = layTiles(image, { tile: 3 });

  expect(result).toMatchImageData(`
    128 128 255
    0 255 128
    0 0 255
  `);
});

test('a tile where every value is equal becomes all zero', () => {
  const image = testUtils.createGreyImage(`
    7 7
    7 7
  `);

  const result = layTiles(image, { tile: 2 });

  expect(result).toMatchImageData(`
    0 0
    0 0
  `);
});

test('throws when the tile size does not divide the dimensions', () => {
  const image = testUtils.createGreyImage(`
    0 1 2 3
    4 5 6 7
  `);

  expect(() => layTiles(image, { tile: 3 })).toThrow(/divisible/);
});

test('throws when the tile size is not a positive integer', () => {
  const image = testUtils.createGreyImage(`
    0 1
    2 3
  `);

  expect(() => layTiles(image, { tile: 0 })).toThrow(/positive integer/);
});
