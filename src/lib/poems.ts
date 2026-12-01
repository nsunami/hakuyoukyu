import { getCollection } from 'astro:content';
import audioIndex from '../data/audio.json';
import type { Lang } from './site';
import { locale } from './site';

export type Poem = Awaited<ReturnType<typeof getCollection<'poems'>>>[number];

export type AudioMeta = {
  file: string;
  duration: number;
  lufs?: number;
};

const AUDIO = audioIndex as Record<string, AudioMeta>;

export async function getPoems(): Promise<Poem[]> {
  const all = await getCollection('poems');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const audioFor = (poem: Poem): AudioMeta | null => AUDIO[poem.data.slug] ?? null;

export const poemHref = (poem: Poem, lang: Lang = 'ja'): string =>
  locale(lang, `/poems/${poem.data.slug}/`);

const DIGITS = '〇一二三四五六七八九';

export function kanjiNumber(n: number): string {
  if (n < 10) return DIGITS[n];
  if (n < 20) return `十${n % 10 ? DIGITS[n % 10] : ''}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${DIGITS[tens]}十${ones ? DIGITS[ones] : ''}`;
}

export const ordinal = (n: number): string => `第${kanjiNumber(n)}`;

export function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function totalDuration(poems: Poem[]): number {
  return poems.reduce((sum, poem) => sum + (audioFor(poem)?.duration ?? 0), 0);
}

/** The author's ＊ footnotes are one string with embedded newlines. */
export const noteLines = (note: string): string[] => note.split('\n');
