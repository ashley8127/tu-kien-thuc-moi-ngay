const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { KNOWLEDGE, TOPICS } = require('../src/data.js');
const { IMAGES } = require('../src/images.js');

const ROOT = path.join(__dirname, '..');
const LIC_OK = /^(CC0|Public domain|CC BY(-SA)?( \d\.\d)?( [a-z]{2})?|No restrictions|Attribution)$/i;
const ids = Object.keys(IMAGES).map(Number).sort((a, b) => a - b);

test('hero image coverage is high and spread over all topics', () => {
  assert.strictEqual(ids.length, 450, `coverage ${ids.length}/450, expected 450/450`);
  for (const topic of Object.keys(TOPICS)) {
    const n = KNOWLEDGE.filter(k => k.topic === topic && IMAGES[k.id]).length;
    assert.strictEqual(n, 45, `topic ${topic} only ${n}/45 images`);
  }
});

test('manifest entries are complete, free-licensed and bilingual', () => {
  const seenFiles = new Set();
  for (const id of ids) {
    const img = IMAGES[id], k = KNOWLEDGE[id];
    assert.ok(k && k.id === id, `manifest id ${id} is not a knowledge item`);
    assert.strictEqual(img.file, `assets/img/${id}.jpg`, `id ${id} file path`);
    assert.ok(!seenFiles.has(img.file), `duplicate file ${img.file}`);
    seenFiles.add(img.file);
    assert.ok(LIC_OK.test(img.licence), `id ${id} licence "${img.licence}" not free-licensed`);
    assert.ok(img.credit && img.credit.trim().length >= 2, `id ${id} missing credit`);
    assert.ok(/^https:\/\//.test(img.source), `id ${id} source not a URL: ${img.source}`);
    assert.strictEqual(img.altEn, k.title.en, `id ${id} altEn`);
    assert.strictEqual(img.altVi, k.title.vi, `id ${id} altVi`);
    assert.ok(img.w >= 200 && img.h >= 140, `id ${id} dimensions ${img.w}x${img.h}`);
  }
});

test('bundled thumbnails exist, are JPEGs, each <=100 KB, total <=20 MB', () => {
  let total = 0;
  for (const id of ids) {
    const file = path.join(ROOT, IMAGES[id].file);
    assert.ok(fs.existsSync(file), `missing ${IMAGES[id].file}`);
    const buf = fs.readFileSync(file);
    assert.ok(buf.length >= 3000, `${IMAGES[id].file} suspiciously small (${buf.length} B)`);
    assert.ok(buf.length <= 100 * 1024, `${IMAGES[id].file} ${buf.length} B over 100 KB`);
    assert.strictEqual(buf[0], 0xff, `${IMAGES[id].file} not a JPEG`);
    assert.strictEqual(buf[1], 0xd8, `${IMAGES[id].file} not a JPEG`);
    total += buf.length;
  }
  assert.ok(total <= 20 * 1024 * 1024,
    `total image size ${(total / 1048576).toFixed(2)} MB over 20 MB`);
  // No orphan thumbnails for items without a manifest entry.
  const onDisk = fs.readdirSync(path.join(ROOT, 'assets/img'))
    .filter(f => /^\d+\.jpg$/.test(f)).map(f => Number(f.slice(0, -4)));
  assert.deepStrictEqual(onDisk.sort((a, b) => a - b), ids,
    'assets/img files do not match the manifest');
});

test('credits.json mirrors the manifest (attribution evidence)', () => {
  const credits = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'assets/img/credits.json'), 'utf8'));
  assert.deepStrictEqual(Object.keys(credits).map(Number).sort((a, b) => a - b), ids);
  for (const id of ids) {
    assert.strictEqual(credits[id].credit, IMAGES[id].credit, `id ${id} credit`);
    assert.strictEqual(credits[id].licence, IMAGES[id].licence, `id ${id} licence`);
    assert.strictEqual(credits[id].source, IMAGES[id].source, `id ${id} source`);
  }
});

test('app wires the hero, fallback, credits and packaging', () => {
  const html = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8');
  assert.ok(html.includes('<script src="images.js"></script>'), 'index.html loads images.js');
  const app = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
  assert.ok(app.includes('deepHeroHTML(k, tp)'), 'deep read renders the hero');
  assert.ok(app.includes('loading="lazy"'), 'hero image lazy-loads');
  assert.ok(app.includes('is-fallback'), 'styled fallback on missing/error image');
  assert.ok(app.includes('creditsHTML()'), 'profile shows image credits');
  const css = fs.readFileSync(path.join(ROOT, 'src/styles.css'), 'utf8');
  assert.ok(/\.deep-hero img\{[^}]*object-fit:cover/.test(css),
    'hero uses object-fit:cover (crop, never squeeze)');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(pkg.build.files.includes('assets/img/**/*'),
    'electron-builder files include assets/img');
});
