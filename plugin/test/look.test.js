'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const PLUGIN = path.join(__dirname, '..', 'src', 'tollroll', 'usr', 'local', 'emhttp', 'plugins', 'tollroll');
const read = (...p) => fs.readFileSync(path.join(PLUGIN, ...p), 'utf8');
// The body of the first rule whose whole selector is sel, found as plain text:
// the selector opens its line or follows the rule before it.
function rule(css, sel) {
  for (let at = css.indexOf(sel); at >= 0; at = css.indexOf(sel, at + 1)) {
    const lead = css.slice(css.lastIndexOf('\n', at - 1) + 1, at).trim();
    const open = css.indexOf('{', at);
    if ((lead === '' || lead.endsWith('}')) && open >= 0 && css.slice(at + sel.length, open).trim() === '') {
      return css.slice(open + 1, css.indexOf('}', open));
    }
  }
}

test("the switches, the save tick and the views move on TowerTorch's motion tokens", () => {
  const settings = read('styles', 'settings.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const tile = read('styles', 'tile.css').replace(/\/\*[\s\S]*?\*\//g, '');
  // The README buttons' sheen is TowerTorch's own and stops where its motion is off.
  const timed = (css) => [...css.matchAll(/(?:transition|animation):([^;}]*)/g)]
    .map((m) => m[1].replace(/var\(--tt-motion-[a-z-]+, ?\d+ms\)/g, ''))
    .filter((v) => /\b\d*\.?\d+m?s\b/.test(v) && !/trs-rbtn-sheen/.test(v));
  assert.deepEqual(timed(settings), [], 'settings.css keeps a time of its own');
  assert.deepEqual(timed(tile), [], 'tile.css keeps a time of its own');
  assert.match(settings, /transition: background-color var\(--tt-motion-control-dur, 120ms\);/);
  assert.match(settings, /transition: left var\(--tt-motion-control-dur, 150ms\);/);
  assert.match(rule(settings, '.trs-saved'), /transition: opacity var\(--tt-motion-fade-dur, 200ms\);/);
  assert.match(rule(tile, '.trl-hs button'), /transition:background-color var\(--tt-motion-control-dur,150ms\),color var\(--tt-motion-control-dur,150ms\),opacity var\(--tt-motion-control-dur,150ms\)/);
});

test('a disabled button keeps a faint wash and dims only its words', () => {
  const settings = read('styles', 'settings.css');
  const layer = settings.slice(settings.indexOf('@layer tollroll-settings'));
  for (const want of [
    'html.tt-popups-on #trs-cfg .trs-btn:disabled { opacity: 1 !important; background: rgb(255 255 255 / .06) !important; box-shadow: none !important; color: color-mix(in oklab, var(--tt-text, #e6e6e6) 38%, transparent) !important; cursor: not-allowed !important; }',
    'html.tt-popups-on:is(.Theme--white, .Theme--azure) #trs-cfg .trs-btn:disabled { background: rgb(0 0 0 / .05) !important; }'
  ]) assert.ok(layer.includes(want), want);
  const tile = read('styles', 'tile.css');
  assert.match(rule(tile, '.trl-w-btn:disabled'), /opacity: 1; background: rgb\(255 255 255 \/ \.06\) !important; color: color-mix\(in oklab, currentColor 38%, transparent\) !important; cursor: not-allowed;/);
  assert.match(tile, /:is\(\.Theme--white, \.Theme--azure\) \.trl-w-btn:disabled \{ background: rgb\(0 0 0 \/ \.05\) !important; \}/);
});

test('a device on the map and a button in the status window stand on a fill, with no line round them', () => {
  const tile = read('styles', 'tile.css');
  const dev = rule(tile, '.trl-dev');
  assert.doesNotMatch(dev, /border:/);
  assert.match(dev, /background:color-mix\(in srgb,currentColor 6%,transparent\)/);
  const here = rule(tile, '.trl-here .trl-dev');
  assert.doesNotMatch(here, /border|box-shadow/);
  assert.match(here, /background:color-mix\(in srgb,var\(--tt-accent,#f4c63d\) 16%,transparent\)/, 'this server wears the accent as a wash');
  const btn = rule(tile, '.trl-dlg-btn');
  assert.match(btn, /border:0/);
  assert.match(btn, /background:color-mix\(in srgb,currentColor 10%,transparent\)/);
});

test("the tile in no fortress shows its glyph bare, in the quiet text's colour", () => {
  const gl = rule(read('styles', 'tile.css'), '.trl-empty-gl');
  assert.match(gl, /background:none/);
  assert.match(gl, /color:var\(--tt-text-dim,var\(--alt-text-color,#8d8d8d\)\)/);
  assert.match(rule(read('styles', 'tile.css'), '.trl-empty-gl svg'), /width:20px;height:20px/);
  assert.doesNotMatch(read('styles', 'tile.css'), /\.trl-empty-gl\{[^}]*border-radius/);
});

test("with TowerTorch a row's state keeps its words quiet and gives its colour to the dot, read from TowerTorch's state tokens", () => {
  const tile = read('styles', 'tile.css');
  assert.match(tile, /html\.tt-popups-on \.trl,html\.tt-popups-on \.trl-dlg-back\{--trl-ok:var\(--tt-ok,#2f9e5b\);--trl-warn:var\(--tt-warn,#d97a1c\);--trl-fail:var\(--tt-err,#d64545\);--trl-idle:var\(--tt-info,#4a8fd9\);--trl-off:var\(--tt-text-dim,#8a8a8a\)\}/);
  assert.match(tile, /html\.tt-popups-on \.trl-row>\.trl-state\{color:var\(--tt-text-dim,inherit\)\}/);
  assert.match(tile, /html\.tt-popups-on \.trl-row>\.trl-state>\.trl-dot\{color:var\(--trl-tone\)\}/);
  for (const tone of ['ok', 'warn', 'fail', 'idle', 'off']) {
    assert.match(tile, new RegExp(`\\.trl-${tone}\\{--trl-tone:var\\(--trl-${tone}\\);color:var\\(--trl-tone\\)\\}`), tone);
  }
});

test('a disabled button keeps its look under the pointer', () => {
  const settings = read('styles', 'settings.css');
  const tile = read('styles', 'tile.css');
  for (const [css, sel] of [[settings, '.trs-btn'], [settings, '.trs-btn.trs-btn-accent'], [tile, '.trl-w-btn'], [tile, 'html.tt-popups-on .trl-w-btn']]) {
    assert.equal(rule(css, sel + ':hover'), undefined, sel + ' hovers while disabled');
    assert.ok(rule(css, sel + ':not(:disabled):hover'), sel + ' has no hover');
  }
});
