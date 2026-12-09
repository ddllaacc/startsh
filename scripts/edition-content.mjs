import { createPuzzle } from '../src/utils/puzzle.mjs';

export function addDays(iso, days) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error(`Invalid date: ${iso}`);
  const start = new Date(iso + 'T00:00:00Z');
  if (!Number.isFinite(+start) || start.toISOString().slice(0, 10) !== iso) throw new Error(`Invalid date: ${iso}`);
  start.setUTCDate(start.getUTCDate() + days);
  return start.toISOString().slice(0, 10);
}

const normalize = text => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
function requireText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be nonempty text`);
}

export function validateCatalog(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('No editions');
  const dates = new Set();
  for (const { date, teams, hotTake, puzzle } of entries) {
    addDays(date, 0);
    if (dates.has(date)) throw new Error(`Duplicate edition date: ${date}`);
    dates.add(date);
    requireText(teams?.team1, `${date} team 1`);
    requireText(teams?.team2, `${date} team 2`);
    if (normalize(teams.team1) === normalize(teams.team2)) throw new Error(`${date} repeats the same side`);
    requireText(hotTake, `${date} hot take`);
    requireText(puzzle?.answer, `${date} puzzle answer`);
    requireText(puzzle?.category, `${date} puzzle category`);
    if (!['easy', 'medium', 'hard'].includes(puzzle.difficulty)) throw new Error(`${date} needs a known difficulty`);
    const cells = createPuzzle(puzzle.answer, puzzle.difficulty, date);
    if (!cells.some(c => c.hidden) || cells.some(c => c.hidden && !/^[A-Za-z0-9]$/.test(c.char))) {
      throw new Error(`Unplayable puzzle on ${date}`);
    }
  }
}

export function validateWeeklyBatch(batch, existing = []) {
  if (!Array.isArray(batch) || batch.length !== 7) throw new Error('A weekly batch must have exactly seven editions');
  validateCatalog(batch);
  const withinBatch = new Set();
  // Historical duplicates are retained, but newly added answers must not echo the prior month.
  const first = batch[0].date;
  const recent = new Set(existing.filter(e => e.date >= addDays(first, -30) && e.date < first)
    .map(e => normalize(e.puzzle.answer)));
  batch.forEach(({ date, puzzle }, index) => {
    if (date !== addDays(first, index)) throw new Error(`Missing or out-of-order date at edition ${index + 1}`);
    const key = normalize(puzzle.answer);
    if (recent.has(key) || withinBatch.has(key)) throw new Error(`Repeated puzzle answer on ${date}: ${puzzle.answer}`);
    withinBatch.add(key);
  });
}

export function dateDraft(start, draft, catalog = []) {
  if (!Array.isArray(draft)) throw new Error('Input must be an array of draft editions');
  const batch = draft.map((edition, offset) => ({ ...edition, date: addDays(start, offset) }));
  validateWeeklyBatch(batch, catalog);
  const occupied = new Set(catalog.map(edition => edition.date));
  for (const { date } of batch) if (occupied.has(date)) throw new Error(`Edition already exists: ${date}`);
  return batch;
}
