import { Image } from '../lib/index.js';

const width = 8;
const height = 8;
const data = new Uint8Array(width * height);
for (let i = 0; i < data.length; i++) data[i] = (i * 5 + 2) % 64;
const sheet = new Image(width, height, { colorModel: 'GREY', data });
const laid = sheet.layTiles({ tile: 4 });
for (let row = 0; row < height; row++) {
  const cells = [];
  for (let column = 0; column < width; column++) {
    cells.push(String(laid.getValue(column, row, 0)));
  }
  console.log(cells.join(' '));
}
