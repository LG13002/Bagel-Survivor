// Packs dist-zip/ into everything-bagel-<version>.zip with index.html at the top level (what game-hosting sites
// expect). No extra downloads: a plain zip writer on Node's own zlib. Run by `npm run build:zip`.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'dist-zip');
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const out = path.join(root, `everything-bagel-${version}.zip`);

const files = [];
const walk = (d) => {
  for (const name of fs.readdirSync(d).sort()) {
    const p = path.join(d, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(dir);
if (!files.some((f) => path.relative(dir, f) === 'index.html')) throw new Error('dist-zip/index.html is missing: run the zip build first');

// A fixed date (2020-01-01) so the same build always makes the same zip.
const TIME = 0, DATE = ((2020 - 1980) << 9) | (1 << 5) | 1;
const locals = [];
const central = [];
let offset = 0;
for (const f of files) {
  const name = Buffer.from(path.relative(dir, f).split(path.sep).join('/'));
  const raw = fs.readFileSync(f);
  const packed = zlib.deflateRawSync(raw, { level: 9 });
  const crc = zlib.crc32(raw);
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0, 6); head.writeUInt16LE(8, 8);
  head.writeUInt16LE(TIME, 10); head.writeUInt16LE(DATE, 12); head.writeUInt32LE(crc, 14);
  head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(raw.length, 22); head.writeUInt16LE(name.length, 26); head.writeUInt16LE(0, 28);
  locals.push(head, name, packed);
  const c = Buffer.alloc(46);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0, 8); c.writeUInt16LE(8, 10);
  c.writeUInt16LE(TIME, 12); c.writeUInt16LE(DATE, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(packed.length, 20);
  c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
  central.push(c, name);
  offset += 30 + name.length + packed.length;
}
const cd = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
fs.writeFileSync(out, Buffer.concat([...locals, cd, end]));
console.log(`${path.basename(out)}: ${files.length} files, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
