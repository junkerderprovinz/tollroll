'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { glimstoneFile } = require('./glimstone-source');

const REPO = path.join(__dirname, '..', '..');
const card = JSON.parse(fs.readFileSync(path.join(REPO, 'glimstone.json'), 'utf8'))
  .targets.find((t) => t.mode === 'copy' && t.name === 'fortress card');

test("the fortress card is GlimStone's own, unchanged", async () => {
  assert.ok(card, 'glimstone.json has no fortress card copy target');
  assert.equal(card.files.length, 2);
  for (const { from, to } of card.files) {
    const want = await glimstoneFile(card.version, from);
    const have = fs.readFileSync(path.join(REPO, to));
    assert.ok(have.equals(want.body), `${to} is not ${from} of GlimStone ${want.ref}`);
  }
});
