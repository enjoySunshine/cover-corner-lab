import { Image } from '../Image.ts';

export interface LayTilesOptions {
  /**
   * Width and height of each square tile. The image's width and height must
   * be divisible by this value.
   */
  tile: number;
}

/**
 * Split an image into square tiles and level every tile independently.
 * Within each tile the distinct values are ranked from smallest to largest
 * and mapped onto equally spaced steps covering the whole value range
 * `[0, image.maxValue]`, as if the tile were a grey strip collected on its
 * own.
 * @param image - Image to process.
 * @param options - Lay tiles options.
 * @returns The processed image.
 */
export function layTiles(image: Image, options: LayTilesOptions): Image {
  const { tile } = options;

  if (!Number.isInteger(tile) || tile < 1) {
    throw new RangeError(`tile must be a positive integer. Received ${tile}`);
  }

  if (image.width % tile !== 0 || image.height % tile !== 0) {
    throw new RangeError(
      `image dimensions (${image.width}x${image.height}) must be divisible by tile size ${tile}`,
    );
  }

  const result = new Image(image.width, image.height, {
    colorModel: image.colorModel,
    bitDepth: image.bitDepth,
  });

  const tilesX = image.width / tile;
  const tilesY = image.height / tile;

  for (let tileRow = 0; tileRow < tilesY; tileRow++) {
    for (let tileColumn = 0; tileColumn < tilesX; tileColumn++) {
      const startRow = tileRow * tile;
      const startColumn = tileColumn * tile;

      for (let channel = 0; channel < image.channels; channel++) {
        const values: number[] = [];
        for (let row = 0; row < tile; row++) {
          for (let column = 0; column < tile; column++) {
            values.push(
              image.getValue(startColumn + column, startRow + row, channel),
            );
          }
        }

        const distinct = [...new Set(values)].toSorted((a, b) => a - b);
        const ranks = new Map<number, number>(
          distinct.map((value, index) => [value, index]),
        );
        const scale =
          distinct.length > 1 ? image.maxValue / (distinct.length - 1) : 0;

        for (let row = 0; row < tile; row++) {
          for (let column = 0; column < tile; column++) {
            const value = image.getValue(
              startColumn + column,
              startRow + row,
              channel,
            );
            result.setValue(
              startColumn + column,
              startRow + row,
              channel,
              Math.round((ranks.get(value) ?? 0) * scale),
            );
          }
        }
      }
    }
  }

  return result;
}
