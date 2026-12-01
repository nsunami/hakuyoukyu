export type Lang = 'ja' | 'en';

/** Prefix for internal links. Astro's `base` only applies to routes it emits. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const href = (path: string): string => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

/** Path for a route in a given locale. Japanese is unprefixed. */
export const locale = (lang: Lang, path: string): string =>
  lang === 'en' ? href(`/en${path}`) : href(path);

export const SITE = {
  title: '白羊宮',
  titleReading: 'はくようきゅう',
  author: '薄田泣菫',
  authorReading: 'すすきだ きゅうきん',
  authorRoman: 'Susukida Kyūkin',
  reader: 'Nami Sunami',
  year: 1906,
  publisher: '金尾文淵堂',
  origin: 'https://nsunami.github.io',
  aozora: {
    card: 'https://www.aozora.gr.jp/cards/000150/card50558.html',
    text: 'https://www.aozora.gr.jp/cards/000150/files/50558_61357.html',
    cardNo: '50558',
    inputter: 'golconda',
    proofreader: 'Juki',
    edition: '「白羊宮」金尾文淵堂、1906（明治39）年5月7日発行',
    created: '2017年3月11日',
  },
} as const;
