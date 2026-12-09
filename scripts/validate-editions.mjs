import { readFileSync } from 'node:fs';
import { validateCatalog, validateWeeklyBatch } from './edition-content.mjs';
const all = JSON.parse(readFileSync(new URL('../src/content/editions.json', import.meta.url)));
validateCatalog(all);
const sorted = [...all].sort((a, b) => a.date.localeCompare(b.date));
validateWeeklyBatch(sorted.slice(-7), sorted.slice(0, -7));
console.log(`Validated ${all.length} editions and seven contiguous release dates.`);
