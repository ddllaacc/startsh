import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { dateDraft, validateCatalog } from './edition-content.mjs';

try {
  const { values } = parseArgs({ options: {
    start: { type: 'string' }, input: { type: 'string' }, write: { type: 'boolean' }
  } });
  if (!values.start || !values.input) {
    if (process.env.GITHUB_ACTIONS === 'true' && !values.start && !values.input) {
      console.log('Legacy schedule retired. Supply a reviewed draft and explicit edition dates. No content changed.');
      process.exit(0);
    }
    throw new Error('Usage: npm run generate -- --start YYYY-MM-DD --input content/your-week.json [--write]');
  }
  const catalogPath = new URL('../src/content/editions.json', import.meta.url);
  const existing = JSON.parse(readFileSync(catalogPath, 'utf8'));
  const draft = JSON.parse(readFileSync(values.input, 'utf8'));
  const batch = dateDraft(values.start, draft, existing);
  const merged = [...existing, ...batch].sort((a, b) => a.date.localeCompare(b.date));
  validateCatalog(merged);
  if (values.write) {
    const temp = new URL(catalogPath.href + '.tmp');
    writeFileSync(temp, JSON.stringify(merged, null, 2) + '\n', { flag: 'wx' });
    renameSync(temp, catalogPath);
    console.log(`Added ${batch[0].date} through ${batch.at(-1).date}. Review the diff before pushing.`);
  } else {
    console.log(JSON.stringify(batch, null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
