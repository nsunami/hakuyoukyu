import { audioFor } from '../poems';
import type { ListItem, Stats } from '../list';
import type { Poem, Track } from '../types';
import { parse } from 'yaml';
import { href } from '../site';

const files = import.meta.glob('../../content/poems/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function split(raw: string): Poem {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!match) throw new Error('Poem file is missing front matter');
  return { ...(parse(match[1]) as Poem), body: raw.slice(match[0].length) };
}

const all: Poem[] = Object.values(files)
  .map(split)
  .sort((a, b) => a.order - b.order);

const bySlug = new Map(all.map((poem) => [poem.slug, poem]));

export const getAllPoems = (): Poem[] => all;

export const getPoem = (slug: string): Poem | undefined => bySlug.get(slug);

export const getNeighbours = (slug: string): { prev: Poem | null; next: Poem | null } => {
  const index = all.findIndex((poem) => poem.slug === slug);
  return { prev: all[index - 1] ?? null, next: all[index + 1] ?? null };
};

export const getList = (): ListItem[] =>
  all.map((poem) => ({
    order: poem.order,
    slug: poem.slug,
    title: poem.title,
    reading: poem.reading,
    titleEn: poem.title_en,
    starred: poem.starred,
    duration: audioFor(poem.slug)?.duration ?? null,
  }));

/** Tracks for the persistent player, in book order, recorded poems only. */
export const getQueue = (): Track[] =>
  all.flatMap((poem) => {
    const audio = audioFor(poem.slug);
    if (!audio) return [];
    return [
      {
        order: poem.order,
        slug: poem.slug,
        title: poem.title,
        src: href(`/audio/${audio.file}`),
        duration: audio.duration,
        cues: poem.cues,
      },
    ];
  });

export const getStats = (): Stats => {
  const recorded = all.filter((poem) => audioFor(poem.slug));
  return {
    total: all.length,
    recorded: recorded.length,
    runtime: recorded.reduce((sum, poem) => sum + (audioFor(poem.slug)?.duration ?? 0), 0),
    characters: all.reduce((sum, poem) => sum + poem.chars, 0),
  };
};
