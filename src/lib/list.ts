export type Stats = {
  total: number;
  recorded: number;
  runtime: number;
  characters: number;
};

export type ListItem = {
  order: number;
  slug: string;
  title: string;
  reading: string;
  titleEn: string;
  starred: boolean;
  duration: number | null;
};

export type Link = { slug: string; title: string };
