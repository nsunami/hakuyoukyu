# 白羊宮 — Hakuyōkyū

A reading edition of 薄田泣菫『白羊宮』(1906): all sixty-four poems, set to be read
vertically, with recordings added one poem at a time.

Live at **https://nsunami.github.io/hakuyoukyu/**

- 本文 is public domain, via [青空文庫](https://www.aozora.gr.jp/cards/000150/card50558.html)
- 朗読 by Nami Sunami
- 64 poems, 17,670 characters, about an hour when read aloud

## Stack

SvelteKit 3 + Svelte 5, `@sveltejs/adapter-static`, fully prerendered (136 pages).
No client-side data fetching, no external fonts, no analytics.

SvelteKit 3 keeps its configuration in `vite.config.ts` (there is no `svelte.config.js`),
and `#lib/*` is a package `imports` alias declared in `package.json`.

## Commands

```bash
pnpm dev          # local dev at http://localhost:5173/hakuyoukyu/
pnpm build        # static build into build/
pnpm preview      # serve the build
pnpm check        # svelte-check

pnpm import       # re-import the Aozora HTML (only when the source changes)
pnpm audio        # process new recordings in audio-src/
pnpm audio --cues # …and write detected line timings into the poetry
```

## Adding a recording

1. Record one poem. Save it in `audio-src/` with any name that contains the poem's
   slug, e.g. `28-maboroshi-nariki.wav` or `maboroshi-nariki-幻なりき.wav`.
   Masters are git-ignored; keep the WAVs backed up elsewhere.
2. Run `pnpm audio`. Each track is trimmed of dead air, normalized to −16 LUFS
   (true peak −1.5 dBFS), and encoded to mono 96 kbps MP3 in `static/audio/`.
   Durations are written to `src/data/audio.json`.
3. Add line timings so the text can follow the voice. `pnpm audio --cues` guesses
   them from the pauses in the read; check them against the audio and adjust the
   `cues:` list in the poem's Markdown. Each entry is `[start, end]` in seconds
   for one verse line, in order.
4. Commit the MP3, `audio.json`, the poem and the cues. The site rebuilds itself.

Recordings should stay dry — no music bed, no reverb. Loudness is normalized for you.

## Editing a poem

Poems live in `src/content/poems/NN-slug.md`. Front matter:

| field | meaning |
| --- | --- |
| `order` | position in the book, 1–64 |
| `slug` | URL fragment, also the audio filename |
| `title` / `reading` | 漢字 title and its かな |
| `title_en` | working translation of the title, shown in the English UI |
| `starred` | the ＊ poems as printed |
| `chars` | verse length, for the index |
| `notes` | the poet's own ＊ footnotes |
| `translation_en` | working translation, one paragraph per stanza |
| `cues` | `[start, end]` per verse line |

The body is raw HTML so that cues and ruby survive exactly:

```html
<div class="stanza">
<div class="line" data-line="0"><ruby>幻<rt>まぼろし</rt></ruby>なりき、</div>
</div>
```

## How the reading works

- Vertical text is the default (`writing-mode: vertical-rl`), the poem scrolls
  sideways, and a wheel over the text moves it the way you expect.
- 縦書き／横書き, furigana, text size and the translation toggle live in
  `localStorage`; `src/app.html` applies them before paint so nothing flashes.
- One `<audio>` element lives in `+layout.svelte`, outside the page. Navigating
  between poems does not interrupt playback, and the queue continues to the next
  recording when a track ends.
- `src/lib/player.svelte.ts` holds playback state; `activeLine` is derived from the
  cues, and the poem follows the voice.

## Design

`src/styles/tokens.css` holds the palette (生成り paper, 墨 ink, 朱 vermilion, and a
night ground). `base.css` is the reset and shared type; `poem.css` is the poem
typography, global because the verse is injected with `{@html}`.

## Deploying

Push to `main`; `.github/workflows/deploy.yml` builds and publishes to Pages.
The repository's Pages source must be set to **GitHub Actions**.

The base path `/hakuyoukyu` appears in two places — `vite.config.ts` (`paths.base`)
and `src/lib/site.ts` (`BASE`). Change both if the site moves to a domain root.

## Credits and rights

- 底本：『白羊宮』金尾文淵堂、1906（明治39）年5月7日発行
- 入力：golconda　校正：Juki　（青空文庫、2017年3月11日作成）
- 挿画：満谷国四郎（1874–1936）、鹿子木孟郎（1874–1941）
- 本文・挿画はパブリックドメイン。朗読音声は Nami Sunami による録音。

## Still to do

- 63 of 64 recordings
- a generated social card per poem
- cue checking is manual; the automatic pass is only a first guess
