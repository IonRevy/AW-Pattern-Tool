// Packs pattern files into one file the app takes:
//   node pack.mjs <out.js> <file.js> [more.js ...]
// The same as the tool's "Save all as one file".
import fs from 'node:fs';
import path from 'node:path';
import { pack } from './src/pack.js';

const [out, ...given] = process.argv.slice(2);
if (!out || given.length === 0) {
  console.error('Usage: node pack.mjs <out.js> <file.js> [more.js ...]');
  process.exit(1);
}
if (given.some((file) => path.resolve(file) === path.resolve(out))) {
  console.error('The file to write is also one of the files to pack.');
  process.exit(1);
}
const files = given.map((file) => ({ name: path.basename(file).replace(/\.js$/i, ''), source: fs.readFileSync(file, 'utf8') }));
fs.writeFileSync(out, pack(files));
console.log(`Packed ${files.length} ${files.length === 1 ? 'file' : 'files'} into ${out}.`);
