import audioIndex from '../data/audio.json';
import { href, locale, type Lang } from './site';

export type AudioMeta = {
  file: string;
  duration: number;
  lufs?: number;
};

const AUDIO = audioIndex as Record<string, AudioMeta>;

export const audioFor = (slug: string): AudioMeta | null => AUDIO[slug] ?? null;

export const audioSrc = (slug: string): string | null => {
  const audio = AUDIO[slug];
  return audio ? href(`/audio/${audio.file}`) : null;
};

export const poemHref = (slug: string, lang: Lang = 'ja'): string =>
  locale(lang, `/poems/${slug}/`);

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

export const noteLines = (note: string): string[] => note.split('\n');
