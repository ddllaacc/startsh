import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addDays, dateDraft, validateCatalog, validateWeeklyBatch } from './edition-content.mjs';
import { createPuzzle } from '../src/utils/puzzle.mjs';

const file = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const draft = file('../content/december-relaunch.json');
const catalog = file('../src/content/editions.json');

test('same dated title yields the same positions, preserving all literal characters', () => {
  const answer = 'Spider-Man: Across the Spider-Verse (2023) — Amélie’s Cut';
  const p = createPuzzle(answer, 'medium', '2026-12-09');
  assert.deepEqual(p, createPuzzle(answer, 'medium', '2026-12-09'));
  assert.equal(p.map(c => c.char).join(''), answer);
  assert.ok(p.some(c => c.hidden));
  assert.ok(p.some(c => !c.hidden && /^[A-Za-z]$/.test(c.char)));
  assert.ok(p.every(c => !c.hidden || /^[A-Za-z]$/.test(c.char)));
});

test('numeric archive titles use only numeric blanks and keep an anchor', () => {
  const p = createPuzzle('1984', 'medium', '2026-07-12');
  assert.ok(p.some(c => c.hidden));
  assert.ok(p.some(c => !c.hidden));
  assert.ok(p.every(c => !c.hidden || /^[0-9]$/.test(c.char)));
});

test('difficulty increases hidden letters without compromising solvability', () => {
  const title = 'The Legend of Zelda: Tears of the Kingdom';
  const counts = ['easy','medium','hard'].map(d => createPuzzle(title,d,'2026-12-14').filter(c => c.hidden).length);
  assert.ok(counts[0] < counts[1] && counts[1] < counts[2]);
});

test('preserve all 290 historic editions and validate the published week', () => {
  assert.equal(catalog.filter(e => e.puzzle.legacyMask !== undefined).length, 290);
  assert.doesNotThrow(() => validateCatalog(catalog));
  const batch = catalog.filter(e => e.date >= '2026-12-09' && e.date <= '2026-12-15');
  assert.deepEqual(batch, dateDraft('2026-12-09', draft, catalog.filter(e => e.date < '2026-12-09')));
  assert.equal(batch[0].date, '2026-12-09');
  assert.equal(batch.at(-1).date, '2026-12-15');
});

test('publishing rejects invalid dates, skipped days, malformed content and occupied dates', () => {
  assert.throws(() => addDays('2026-02-30', 0), /Invalid date/);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  const good = dateDraft('2027-01-01', draft);
  const gap = structuredClone(good);
  gap[6].date = '2027-01-08';
  assert.throws(() => validateWeeklyBatch(gap), /Missing or out-of-order/);
  const malformed = structuredClone(draft);
  malformed[0].teams.team1 = '';
  assert.throws(() => dateDraft('2027-01-01', malformed), /nonempty/);
  assert.throws(() => dateDraft('2026-12-09', draft, catalog), /Edition already exists/);
});

test('publishing rejects repeat answers, ignoring case and punctuation', () => {
  const repeat = structuredClone(draft);
  repeat[1].puzzle.answer = draft[0].puzzle.answer.toUpperCase() + '!';
  assert.throws(() => dateDraft('2027-01-01', repeat), /Repeated puzzle answer/);
  assert.throws(() => dateDraft('2027-01-01', draft, catalog), /Repeated puzzle answer/);
});
