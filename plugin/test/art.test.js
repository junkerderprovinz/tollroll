'use strict';
// The empty cards wear GlimStone's house pictures: each picture comes together on the motion engine
// as TowerTorch stamps it, stands over one title in GlimStone's empty-picture slot, and the engine
// answers every motion level.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const PLUGIN = path.join(__dirname, '..', 'src', 'tollroll', 'usr', 'local', 'emhttp', 'plugins', 'tollroll');
const read = (...p) => fs.readFileSync(path.join(PLUGIN, ...p), 'utf8');
const art = require(path.join(PLUGIN, 'scripts', 'art.js'));

test('every picture is a house picture whose parts come in by layer', () => {
  assert.deepEqual(Object.keys(art.pictures).sort(), ['advice', 'alone', 'apps', 'fortress', 'log', 'open', 'rules']);
  for (const [kind, svg] of Object.entries(art.pictures)) {
    assert.match(svg, /^<svg viewBox="[\d. ]+" class="glim-art glim-art-scene" focusable="false">/, kind);
    const parts = [...svg.matchAll(/<g data-part="([\w-]+)"( class="([^"]*)")?>/g)];
    assert.ok(parts.every((m) => !m[3] || /^glim-art-l[1-7]$/.test(m[3])), kind + ': a part carries only its layer');
    const layers = parts.map((m) => (m[3] ? +m[3].slice(-1) : 0));
    assert.deepEqual(layers, [...layers].sort((a, b) => a - b), kind + ': the layers rise');
    assert.match(svg, /glim-art-pop glim-art-(idle|twinkle)/, kind + ' keeps moving once it has landed');
    assert.doesNotMatch(svg, /data-part="mote/, kind + ' has no stray spark');
    if (/data-part="seal"/.test(svg)) assert.match(svg, /data-part="glint-1"[^>]*><g class="glim-art-pop glim-art-twinkle">/, kind + ': glints twinkle beside its seal');
    assert.doesNotMatch(svg, /<svg[^>]*>[\s\S]*<svg/, kind + ' nests no svg');
  }
});

test('no picture stands on a plinth, a shadow band or a ground line', () => {
  for (const [kind, svg] of Object.entries(art.pictures)) {
    assert.doesNotMatch(svg, /data-part="(plinth|shadow|ground)"/, kind);
    assert.ok([...svg.matchAll(/<g data-part="[\w-]+"( class="[^"]*")?>/g)].every((m) => m[1]), kind + ': every part comes in on a layer');
  }
});

test('the apps picture is a flag on its pole, drawn in flat fills without a stroke', () => {
  const parts = [...art.pictures.apps.matchAll(/data-part="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(parts.slice(0, 2), ['pole', 'flag']);
  assert.doesNotMatch(art.pictures.apps, /stroke/);
});

test('no two pictures share a clip id', () => {
  const ids = Object.values(art.pictures).flatMap((svg) => [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  assert.equal(new Set(ids).size, ids.length);
});

test('the key outside a fortress has a bow and teeth', () => {
  const key = art.pictures.fortress.split('data-part="key"')[1].split('data-part=')[0];
  assert.match(key, /<circle[^>]*r="16"/, 'the bow');
  assert.equal((key.match(/<rect /g) || []).length, 3, 'the shank and two teeth');
});

test('an empty card is its picture over one title', () => {
  const made = [];
  global.document = {
    createElement(tag) {
      const n = { tagName: tag, children: [], attrs: {}, appendChild(c) { this.children.push(c); return c; }, setAttribute(k, v) { this.attrs[k] = v; } };
      made.push(n);
      return n;
    }
  };
  const box = art.empty('log', 'Noch nichts im Log.');
  delete global.document;
  assert.equal(box.className, 'glim-empty');
  assert.deepEqual(box.children.map((n) => n.className), ['glim-empty-art', 'glim-empty-title']);
  assert.equal(box.children[0].attrs['aria-hidden'], 'true');
  assert.equal(box.children[0].innerHTML, art.pictures.log);
  assert.equal(box.children[1].textContent, 'Noch nichts im Log.');
});

test("the tile's empty views and the settings' empty lists draw their pictures", () => {
  const tile = read('scripts', 'tile.js');
  assert.match(tile, /Art\.empty\('log', view\.apps\.length \? L\.t_nolog : L\.t_empty\)/, 'an empty log, with or without apps');
  assert.match(tile, /note\(L\.t_nofind\)/, 'a search that finds nothing keeps its line');
  assert.match(tile, /Art\.empty\('open', L\.t_open_none\)/);
  assert.match(tile, /Art\.empty\('alone', L\.t_alone\)/);
  assert.match(tile, /Art\.empty\('apps', L\.t_empty\)/, 'an apps view with no app');
  const settings = read('scripts', 'settings.js');
  assert.match(settings, /Art\.empty\('rules', L\.s_rules_none\)/);
  assert.match(settings, /Art\.empty\('advice', L\.a_none\)/);
});

test('the tile outside a fortress shows the gatehouse over its title and the way to the settings', () => {
  const tile = read('scripts', 'tile.js');
  const fn = tile.slice(tile.indexOf('function drawEmpty('), tile.indexOf('\n  }\n', tile.indexOf('function drawEmpty(')));
  assert.match(fn, /Art\.empty\('fortress', removed \? L\.t_removed_title : out \? L\.t_out_title : L\.t_join_title\)/);
  assert.match(fn, /if \(removed\)[^\n]*L\.t_removed_text/, 'after a removal the line says what happened and how back in');
  assert.match(fn, /if \(out\)[^\n]*L\.t_out_text/, 'a tile that stepped out says how it gets back in');
  assert.doesNotMatch(fn, /t_join_text/, 'a card with nothing in it yet carries no hint');
  assert.match(fn, /trl-btn trl-btn-primary/);
  const css = read('styles', 'tile.css');
  assert.match(css, /\.trl-empty\{[^}]*flex-direction:column;[^}]*align-items:center/);
});

test('both pages load the engine and the pictures before the scripts that draw them', () => {
  for (const [file, script] of [['tollroll.Dashboard.page', 'tile.js'], ['tollroll.page', 'settings.js']]) {
    const page = read(file);
    assert.match(page, /styles\/glim-art\.css/, file);
    const at = page.indexOf('scripts/art.js');
    assert.ok(at > 0 && at < page.indexOf("scripts/" + script + "')"), file + ' loads art.js before ' + script);
  }
});

test('every motion level answers every picture dial, inside the reduced-motion gate', () => {
  const css = read('styles', 'glim-art.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const block = (sel, gated) => {
    const i = gated ? css.indexOf('@media (prefers-reduced-motion: no-preference)') : 0;
    const at = css.indexOf(sel + ' {', i);
    return css.slice(at, css.indexOf('}', at));
  };
  const dials = (b) => [...b.matchAll(/(--motion-art-[\w-]+):/g)].map((m) => m[1]).sort().join(',');
  const still = dials(block('html', false));
  assert.equal(still.split(',').length, 6);
  for (const sel of ['html', 'html[data-tt-motion="subtle"]', 'html[data-tt-motion="off"]']) assert.equal(dials(block(sel, true)), still, sel);
  assert.doesNotMatch(css, /data-tt-motion="(wild|storm)"/, 'no rule names a lively level');
  assert.match(css, /html:not\(\[data-tt-motion="off"\]\) \.glim-art \.glim-art-orbit \{[^}]*animation: glim-art-orbit [^;]*infinite/, 'a spark circles until off');
  assert.doesNotMatch(css, /orbit-keep/);
  assert.match(css, /html:not\(\[data-tt-motion="off"\]\) \.glim-art \.glim-art-pop\.glim-art-twinkle \{[^}]*glim-art-twinkle [^,;]*infinite/, 'a glint twinkles until off');
  assert.match(css, /html:not\(\[data-tt-motion="off"\]\) \.glim-empty-art \.glim-art \.glim-art-pop\.glim-art-idle \{[^}]*--art-idle-x: 14px/, 'a small picture idles far enough to be seen');
});
