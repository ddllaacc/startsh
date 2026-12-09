# Startsh daily

A daily two-choice poll, hot take, and timed title puzzle, built as a React / Vite site.

## Run and review

`npm ci`, then `npm run dev`. Open the home page for today (or the dated fallback when today's issue is missing). Add `?review=1` for the last seven editions, or `?edition=YYYY-MM-DD` for a particular released edition. GitHub Pages deploys under `/startsh/`.

## Prepare the next Sunday batch

1. Review the last date in `src/content/editions.json`. Plan the next seven contiguous dates after the last release; if the site had a gap, start on the intended new release date instead of filling stale days. If publishing on Sunday, use the first uncovered date on or after Sunday in New York time.
2. Create a **new** file in `content/` using `content/december-relaunch.json` as the shape. Draft seven different teams, takes and real titles. Earlier editions can remain in the archive. Do not hand-write a puzzle mask, and avoid repeating an answer from the previous 30 days. An editor, or an optional offline drafting tool, chooses content; the game does not need an API key.
3. Review without changing the game: `npm run generate -- --start YYYY-MM-DD --input content/your-week.json`. After reviewing, repeat with `--write`. Re-running with occupied dates fails without overwriting; inspect or revert the unpushed catalog change before retrying. Changing a draft file alone does not change the game.
4. Run `npm test && npm run validate && npm run build`. Play the selected week locally using `?review=1`, including a solve, a give-up, and a receipt link. Commit the new source draft and catalog and review the diff. Merging to `main` runs the tests, catalog validation and build before deploy; there is no paid/scheduled generator running on GitHub.
5. Verify the GitHub Pages workflow succeeded, open the public review link, and check the seven dates. To roll back a bad public batch, revert its commit on `main` and verify the resulting Pages run. Do not rewrite history or manually discard prior editions.

`legacyMask` preserves the previous authored puzzles for auditing, but is not used to render puzzle input. Puzzle cells deterministically derive from the edition date, title and difficulty.
