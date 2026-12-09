const KEYBOARD = /^[A-Za-z]$/;
const RATIOS = { easy: 0.42, medium: 0.56, hard: 0.68 };

function rank(text) {
  let n = 2166136261;
  for (const char of text) n = Math.imul(n ^ char.codePointAt(0), 16777619);
  return n >>> 0;
}

/** Preserve the literal title; blanks are separate state, not a dash character. */
export function createPuzzle(answer, difficulty = 'medium', seed = '') {
  const cells = Array.from(answer.normalize('NFC'), char => ({ char, hidden: false }));
  const letters = cells.flatMap((cell, index) => KEYBOARD.test(cell.char) ? [index] : []);
  // Numeric-only titles already present in the archive get a digit keyboard.
  const input = letters.length >= 2 ? KEYBOARD : /^[0-9]$/;
  const available = cells.flatMap((cell, index) => input.test(cell.char) ? [index] : []);
  if (available.length < 2) throw new Error('A title needs at least two playable letters or digits');
  const anchors = new Set();
  // Keep one visible anchor in each longer word, alongside all literal punctuation.
  let word = [];
  function finishWord() {
    if (word.length >= 3) anchors.add(word[rank(seed + answer + word[0]) % word.length]);
    word = [];
  }
  cells.forEach((cell, index) => {
    if (/\s/u.test(cell.char)) finishWord();
    else if (input.test(cell.char)) word.push(index);
  });
  finishWord();
  const candidates = available.filter(index => !anchors.has(index));
  const ordered = candidates.map(index => [index, rank(seed + '|' + answer + '|' + index)])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const count = Math.min(ordered.length, available.length - 1,
    Math.max(1, Math.round(available.length * (RATIOS[difficulty] ?? RATIOS.medium))));
  ordered.slice(0, count).forEach(([index]) => { cells[index].hidden = true; });
  return cells;
}
