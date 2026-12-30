// Run with: node --test
// The words live in js/site.js, and a typo there breaks the page without any warning.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);

const page = { window: {} };
vm.createContext(page);
vm.runInContext(read('js/pictures.js') + read('js/site.js') + ';window.SITE = SITE;', page);
const { SITE, SCENES, PHOTOS } = page.window;

test('every picture in js/pictures.js exists', () => {
  for (const file of [...Object.values(SCENES), ...Object.values(PHOTOS)]) exists(file);
});

test('every stop on the journey has a drawing', () => {
  for (const stop of SITE.journey) assert.ok(SCENES[stop.drawing], `${stop.place} has no drawing`);
});

test('every project has a cover and a game that exist', () => {
  for (const p of SITE.projects) {
    if (p.cover) assert.ok(PHOTOS[p.cover], `${p.name} has no cover`);
    if (p.demo?.includes('/')) exists(p.demo);
  }
});

test('files named in the page and the styles exist', () => {
  for (const [, file] of read('index.html').matchAll(/(?:src|href)="((?!https?:|#|mailto:)[^"]+)"/g)) exists(file);
  for (const [, file] of read('css/style.css').matchAll(/url\(\.\.\/([^)]+)\)/g)) exists(file);
  for (const file of new Set(read('games/sound-field/index.html').match(/pictures\/[\w-]+\.webp/g))) exists(`games/sound-field/${file}`);
});

test('links to other sites use https', () => {
  const links = JSON.stringify(SITE).match(/http:\/\/[^"]+/g) || [];
  assert.deepEqual(links, []);
});
