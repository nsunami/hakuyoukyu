# AGENTS.md

Reading edition of 薄田泣菫『白羊宮』: 64 public-domain poems, set vertically, with
recordings added one at a time. SvelteKit 3 + Svelte 5, fully prerendered to GitHub
Pages. `README.md` is the human guide; this file is what breaks if you guess.

## Commands

- `pnpm dev` — http://localhost:5173/hakuyoukyu/ (every URL carries the base path)
- `pnpm check` — `svelte-kit sync && svelte-check`; must end 0 errors **and 0 warnings**
- `pnpm build` — static output in `build/`. A healthy build writes **136** `index.html`
  (64 poems × 2 locales, plus cover / 目次 / listen / about per locale). A different
  count means a route or an `entries` export changed.
- There is no test suite and no linter, and CI does not type-check. `pnpm check &&
  pnpm build` is the verification step; CI only builds and deploys.
- After adding a route, run `pnpm check` before trusting types: only it runs
  `svelte-kit sync`, which regenerates `node_modules/$app/tsconfig.json` and the
  route types.

## SvelteKit 3 quirks (not 2.x)

- **No `svelte.config.js`.** Config is passed to `sveltekit({...})` in `vite.config.ts`,
  which returns a Promise, so `defineConfig` is async. Options are flat (`adapter`,
  `paths`, `prerender`), not nested under `kit`.
- **`$lib` does not exist.** Use `#lib/...`, registered twice and both required:
  `"imports"` in `package.json` (Vite/runtime) and `compilerOptions.paths` in
  `tsconfig.json` (svelte-check).
- The base `/hakuyoukyu` is duplicated in `vite.config.ts` (`paths.base`) and
  `src/lib/site.ts` (`BASE`). Change both together. `import.meta.env.BASE_URL` is
  relative during SSR, so never build links from it; use `href()`, `locale()` or
  `switchLocale()`.
- Japanese routes are unprefixed, English lives under `/en/...`. Both trees are thin
  `+page.svelte` files delegating to `#lib/views/*`; edit the view, not the pair.
- Everything is prerendered and `adapter-static` runs `strict: true`, so a route that
  cannot prerender fails the build.

## Data flow

- `src/content/poems/NN-slug.md` is the source of truth. Bodies are raw HTML
  (`<div class="line">`, `<ruby>`), loaded by `#lib/server/content.ts` via
  `import.meta.glob('?raw')` plus YAML front matter.
- Content is server-only and reaches pages through `+page.server.ts` /
  `+layout.server.ts`. Never import `#lib/server/*` from a component.
- One `<audio>` element lives in `#lib/components/PlayerBar.svelte`, rendered once by
  `+layout.svelte`. That is the whole reason playback survives navigation — never move
  it into a poem page.
- `player.setQueue()` runs at init (`untrack`), not in an effect: the poem view selects
  its track from an effect that must already see the queue.
- Reading preferences are `<html data-theme|data-writing|data-furigana>`, set before
  paint in `src/app.html`. CSS keys off them in `src/styles/poem.css`. Keep the vertical
  verse at `width: 100%` or Chrome shrink-wraps it.
- Assets live in `static/` (SvelteKit), not `public/`.

## Do not break these

- **`pnpm import` deletes `src/content/poems/` and regenerates all 64 files**, losing
  cues, translations and hand edits. Only run it to re-import the Aozora HTML.
- **`pnpm audio --cues` rewrites each poem's `cues:` block** from pause detection. The
  guess is approximate (a breath inside a line can outlast a stanza break) — verify
  against the recording. Cue count must equal the number of `.line` elements or the
  highlight silently stops working.
- Recitations are normalized to −16 LUFS, mono 96 kbps; don't hand-master them. A file
  in `audio-src/` must contain the poem's slug or the script aborts.
- The text is 旧字旧仮名 with 外字 already resolved to Unicode. Don't modernize
  characters, add punctuation, or strip ruby. 幻なりき is poem 28.
- The Aozora credits on `/about` (底本・入力 golconda・校正 Juki) are an obligation,
  not copy.

## Deploy

- Changes land on `main`, either directly or through a PR. A push to `main` triggers
  `.github/workflows/deploy.yml`. Pages source is **GitHub Actions**, and the repo is
  public.
- While a deploy replaces hashed chunks, loading the site 404s on `_app/immutable/*`.
  Confirm with `gh run watch` before debugging a "broken" page.

## House style

Paper / ink / 朱 palette in `src/styles/tokens.css`: no bold, no pure black or white,
no rounded cards, vertical text by default. UI copy is Japanese in `#lib/i18n.ts` with
English mirrors in the same objects. English poem titles and translations are 試訳,
not the poet's words.
