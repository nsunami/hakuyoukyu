export type Cue = [number, number];

export interface PoemData {
  order: number;
  slug: string;
  title: string;
  reading: string;
  title_en: string;
  starred: boolean;
  chars: number;
  source_id: string;
  notes: string[];
  translation_en: string[];
  cues: Cue[];
}

export interface Poem extends PoemData {
  body: string;
}

export interface Track {
  order: number;
  slug: string;
  title: string;
  src: string;
  duration: number;
  cues: Cue[];
}
