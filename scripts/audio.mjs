#!/usr/bin/env node
/**
 * Turn a raw reading into a web master.
 *
 *   node scripts/audio.mjs              process every file in audio-src/
 *   node scripts/audio.mjs --force      re-encode even if the mp3 is newer
 *   node scripts/audio.mjs --cues       write detected line timings to the poem
 *
 * Per track: trim dead air at both ends, normalise to −16 LUFS (true peak
 * −1.5 dBFS, the usual streaming target for spoken word), and export mono
 * 96 kbps MP3. Durations land in src/data/audio.json, which the site reads at
 * build time.
 *
 * Cue detection takes the N−1 longest pauses inside the read, where N is the
 * number of verse lines in the poem. That is a good first guess for where the
 * lines begin; nudge them in the Markdown if a breath falls late.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { ff, ffprobeDuration } from './lib/ff.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = join(ROOT, 'audio-src');
const OUT_DIR = join(ROOT, 'static/audio');
const INDEX = join(ROOT, 'src/data/audio.json');
const POEMS = join(ROOT, 'src/content/poems');

const AUDIO_EXT = new Set(['.wav', '.aif', '.aiff', '.flac', '.m4a']);
const TARGET_I = -16;
const TARGET_TP = -1.5;
const TARGET_LRA = 11;
const TRIM_DB = -50;
const TRIM_MIN = 0.25;
const LEAD_KEEP = 0.15;
const TAIL_KEEP = 0.35;

const args = new Set(process.argv.slice(2));
const force = args.has('--force');
const writeCues = args.has('--cues');

const trimFilter = (trim) =>
  `atrim=start=${trim.start.toFixed(3)}:end=${trim.end.toFixed(3)},asetpts=PTS-STARTPTS`;

function detectSilence(file) {
  const { stderr } = ff(
    [
      '-hide_banner',
      '-nostats',
      '-i',
      file,
      '-af',
      `silencedetect=noise=${TRIM_DB}dB:d=${TRIM_MIN}`,
      '-f',
      'null',
      '-',
    ],
    { allowFailure: true },
  );

  const silences = [];
  let start = null;
  for (const line of stderr.split('\n')) {
    const opens = line.match(/silence_start: (-?[\d.]+)/);
    if (opens) start = Number.parseFloat(opens[1]);
    const closes = line.match(/silence_end: ([\d.]+)/);
    if (closes && start !== null) {
      silences.push({ start, end: Number.parseFloat(closes[1]) });
      start = null;
    }
  }
  return silences;
}

function measure(file, trim) {
  const filter = `${trimFilter(trim)},loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=${TARGET_LRA}:print_format=json`;
  const { stderr } = ff(
    ['-hide_banner', '-nostats', '-i', file, '-af', filter, '-f', 'null', '-'],
    { allowFailure: true },
  );

  const match = stderr.match(/\{[\s\S]*?\}/g);
  if (!match) throw new Error(`could not measure loudness of ${file}`);
  return JSON.parse(match[match.length - 1]);
}

function readPoems() {
  return readdirSync(POEMS)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const raw = readFileSync(join(POEMS, name), 'utf8');
      const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
      if (!match) throw new Error(`${name} has no front matter`);
      return { name, path: join(POEMS, name), raw, data: parse(match[1]) };
    });
}

function matchPoem(poems, file) {
  const stem = basename(file, extname(file));
  const exact = poems.find((poem) => stem === poem.data.slug);
  if (exact) return exact;

  const matches = poems.filter((poem) => stem.includes(poem.data.slug.replace(/^\d+-/, '')));
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) {
    throw new Error(
      `${basename(file)} matches several poems: ${matches.map((p) => p.data.slug).join(', ')}`,
    );
  }
  throw new Error(`${basename(file)} does not match any poem slug`);
}

const countLines = (body) => (body.match(/<div class="line"/g) ?? []).length;

/** Verse length per line, ignoring ruby readings and tags. */
function lineLengths(body) {
  return [...body.matchAll(/<div class="line"[^>]*>([\s\S]*?)<\/div>/g)].map((match) =>
    [...match[1].replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '')].filter(
      (char) => !/\s/.test(char),
    ).length,
  );
}

/**
 * Pauses are not reliably longer at line ends than at commas, so match them to
 * the positions the text implies instead: line i should end at roughly its
 * share of the total characters. Pauses that are long get a small bonus.
 */
function cuesFromSilences(silences, trim, lengths, duration) {
  const total = lengths.reduce((sum, n) => sum + n, 0) || 1;
  const expected = [];
  let cumulative = 0;
  for (let i = 0; i < lengths.length - 1; i += 1) {
    cumulative += lengths[i];
    expected.push((duration * cumulative) / total);
  }

  const candidates = silences
    .filter((s) => s.start > trim.start + 0.5 && s.end < trim.end - 0.5)
    .map((s) => ({
      mid: (s.start + s.end) / 2 - trim.start,
      start: s.start - trim.start,
      end: s.end - trim.start,
      length: s.end - s.start,
    }));

  const cuts = [];
  let floor = 0;
  for (const target of expected) {
    const options = candidates.filter((c) => c.mid > floor);
    if (!options.length) return null;
    const best = options.reduce((a, b) => (score(a, target) <= score(b, target) ? a : b));
    cuts.push(best);
    floor = best.mid;
  }

  const cues = [];
  let start = 0;
  for (const cut of cuts) {
    cues.push([Number(start.toFixed(2)), Number(cut.start.toFixed(2))]);
    start = cut.end;
  }
  cues.push([Number(start.toFixed(2)), Number(duration.toFixed(2))]);
  return cues;
}

const score = (candidate, target) =>
  Math.abs(candidate.mid - target) - 0.6 * Math.min(candidate.length, 0.7);

function writeCuesToPoem(poem, cues) {
  const block = `cues:\n${cues.map(([a, b]) => `  - [${a}, ${b}]`).join('\n')}`;
  const next = poem.raw.replace(/^cues: \[\]$/m, block).replace(/^cues:\n(?:  - \[[^\]]*\]\n?)+/m, `${block}\n`);
  writeFileSync(poem.path, next, 'utf8');
}

if (!existsSync(SRC_DIR)) {
  console.error(`no ${SRC_DIR} directory`);
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

const index = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : {};
const poems = readPoems();
const sources = readdirSync(SRC_DIR).filter((name) => AUDIO_EXT.has(extname(name).toLowerCase()));

if (!sources.length) {
  console.log('no audio in audio-src/');
  process.exit(0);
}

for (const name of sources.sort()) {
  const file = join(SRC_DIR, name);
  const poem = matchPoem(poems, file);
  const slug = poem.data.slug;
  const outName = `${slug}.mp3`;
  const out = join(OUT_DIR, outName);

  if (!force && existsSync(out) && statSync(out).mtimeMs > statSync(file).mtimeMs) {
    console.log(`· ${slug} — up to date`);
    continue;
  }

  const rawDuration = ffprobeDuration(file);
  const silences = detectSilence(file);
  const last = silences.at(-1);
  const trim = {
    start: silences[0] && silences[0].start < 0.05 ? Math.max(0, silences[0].end - LEAD_KEEP) : 0,
    end: last && last.end > rawDuration - 0.05 ? Math.min(rawDuration, last.start + TAIL_KEEP) : rawDuration,
  };

  const measured = measure(file, trim);
  const loudnorm = [
    `I=${TARGET_I}`,
    `TP=${TARGET_TP}`,
    `LRA=${TARGET_LRA}`,
    `measured_I=${measured.input_i}`,
    `measured_TP=${measured.input_tp}`,
    `measured_LRA=${measured.input_lra}`,
    `measured_thresh=${measured.input_thresh}`,
    `offset=${measured.target_offset}`,
    'linear=true',
  ].join(':');
  const filter = `${trimFilter(trim)},loudnorm=${loudnorm},aresample=44100`;

  ff([
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    file,
    '-af',
    filter,
    '-ac',
    '1',
    '-ar',
    '44100',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '96k',
    '-map_metadata',
    '-1',
    out,
  ]);

  const duration = ffprobeDuration(out);
  index[slug] = {
    file: outName,
    duration: Number(duration.toFixed(3)),
    lufs: TARGET_I,
  };

  console.log(
    `✓ ${slug} — ${duration.toFixed(2)}s (trimmed ${(rawDuration - duration).toFixed(2)}s, in from ${trim.start.toFixed(2)}s)`,
  );

  if (writeCues) {
    const cues = cuesFromSilences(silences, trim, lineLengths(poem.raw), duration);
    if (cues) {
      writeCuesToPoem(poem, cues);
      console.log(`  cues: ${cues.map(([a, b]) => `${a}–${b}`).join('  ')}`);
    }
  }
}

const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(INDEX, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
console.log(`wrote ${INDEX}`);
