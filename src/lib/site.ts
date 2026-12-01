export type Lang = 'ja' | 'en';

/** Deployment base. Must match `paths.base` in vite.config.ts.
 *  Kept absolute so links, audio and assets behave the same during SSR and in
 *  the browser (SvelteKit's BASE_URL is relative while server rendering). */
const BASE = '/hakuyoukyu';

/** Prefix an internal route or static asset with the deployment base path. */
export const href = (path: string): string => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;

/** Route for a given locale. Japanese is unprefixed. */
export const locale = (lang: Lang, path: string): string =>
  lang === 'en' ? href(`/en${path === '/' ? '/' : path}`) : href(path);

/** Strip the deployment base from a pathname. */
export const pathWithoutBase = (pathname: string): string =>
  BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;

export const langFromPath = (pathname: string): Lang => {
  const path = pathWithoutBase(pathname);
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'ja';
};

/** The same page, presented in `lang`. Japanese is unprefixed. */
export const switchLocale = (lang: Lang, path: string): string =>
  locale(lang, path === '/en' ? '/' : path.startsWith('/en/') ? path.slice(3) : path);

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

/** Absolute site URL for canonical and social metadata. */
export const absolute = (path: string): string => new URL(href(path), SITE.origin).href;
