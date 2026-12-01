#!/usr/bin/env node
/**
 * Import 薄田泣菫『白羊宮』 (青空文庫, card 50558) into per-poem Markdown files.
 *
 *   node scripts/import-aozora.mjs
 *
 * The source is the Shift_JIS XHTML downloaded from Aozora (data/source/).
 * Run this once; after that the generated Markdown is the editable source of
 * truth and this script is only re-run if we need to re-import.
 *
 * What it does:
 *   - splits the book on <h3 class="o-midashi"> into 64 poems
 *   - keeps ruby as <ruby>漢<rt>かん</rt></ruby>
 *   - resolves 外字 <img class="gaiji"> to real Unicode characters
 *   - drops editorial notation (［＃改ページ］ and friends)
 *   - keeps the poet's own ＊ footnotes
 *   - moves the two 挿画 to the poem they introduce
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'data/source/aozora-50558.html');
const OUT_DIR = join(ROOT, 'src/content/poems');

/**
 * JIS X 0213 men-ku-ten → Unicode, for the 外字 images in this text.
 * Derived with Python's euc_jis_2004 codec; listed here so the import has no
 * runtime dependency beyond Node.
 */
const JIS_0213 = {
  '1-14-91': '呿',
  '1-15-09': '喁',
  '1-84-76': '挊',
  '1-87-40': '炷',
  '1-87-61': '熒',
  '1-88-81': '眶',
  '1-89-48': '穭',
  '1-90-91': '莿',
  '1-91-60': '螈',
  '2-04-39': '噞',
  '2-78-60': '𣵀',
  '2-90-44': '釃',
};

/** Reading-based slugs, in book order. `reading` is our addition, not Aozora. */
const POEMS = [
  ['midashi100', 'waga-yuku-umi', 'わがゆくうみ'],
  ['midashi200', 'aa-yamato-nishi-aramashikaba', 'ああやまとにしあらましかば'],
  ['midashi300', 'tamashii-no-tokoi', 'たましいのとこゐ'],
  ['midashi400', 'hitozuma', 'ひとづま'],
  ['midashi500', 'fuyu-no-hi', 'ふゆのひ'],
  ['midashi600', 'nukago', 'ぬかご'],
  ['midashi700', 'hitaki-no-uta', 'ひたきのうた'],
  ['midashi800', 'boukyou-no-uta', 'ばうきやうのうた'],
  ['midashi900', 'hitotsuba-no-uta', 'ひとつばのうた'],
  ['midashi1060', 'yuu-goe', 'ゆふごゑ'],
  ['midashi1160', 'shiwasu-no-ichinichi', 'しはすのいちにち'],
  ['midashi1300', 'youma-jiga', 'えうまじが'],
  ['midashi1460', 'hizakari', 'ひざかり'],
  ['midashi1560', 'fue-no-ne', 'ふえのね'],
  ['midashi1660', 'nio-no-kiyome', 'にほのきよめ'],
  ['midashi1760', 'otome-gokoro', 'をとめごころ'],
  ['midashi1890', 'wasurenu-mami', 'わすれぬまみ'],
  ['midashi2020', 'ribetsu', 'りべつ'],
  ['midashi2150', 'ka-no-sasayaki', 'かのささやき'],
  ['midashi2280', 'toki-no-tsugu-no-hi', 'ときのつぐのひ'],
  ['midashi2380', 'umaki-na', 'うまきな'],
  ['midashi2480', 'maki-no-omoide', 'まきのおもひで'],
  ['midashi2580', 'kuchizuke', 'くちづけ'],
  ['midashi2680', 'ooba-kisumire', 'おほばきすみれ'],
  ['midashi2780', 'ichijiku', 'いちじく'],
  ['midashi2880', 'kokoro-gesou', 'こころげさう'],
  ['midashi2980', 'wakare', 'わかれ'],
  ['midashi3080', 'maboroshi-nariki', 'まぼろしなりき'],
  ['midashi3180', 'tsukimisou-no-utauru', 'つきみさうのうたへる'],
  ['midashi3280', 'nogiku-no-utauru', 'のぎくのうたへる'],
  ['midashi3380', 'yume-zameshi-ori', 'ゆめざめしをり'],
  ['midashi3480', 'umi-no-omoide', 'うみのおもひで'],
  ['midashi3610', 'hakoyanagi', 'はこやなぎ'],
  ['midashi3740', 'naniwa-ubara', 'なにはうばら'],
  ['midashi3870', 'shiro-sumire', 'しろすみれ'],
  ['midashi4000', 'miyako-oji', 'みやこおほぢ'],
  ['midashi4130', 'kibou', 'きぼう'],
  ['midashi4230', 'hijiri-gokoro', 'ひじりごころ'],
  ['midashi4330', 'shinsei', 'しんせい'],
  ['midashi4430', 'koma-no-maboroshi', 'こまのまぼろし'],
  ['midashi4560', 'katakazura', 'かたかづら'],
  ['midashi4690', 'wasuregatami', 'わすれがたみ'],
  ['midashi4820', 'karebara', 'かればら'],
  ['midashi4950', 'koi-no-monoimi', 'こひのものいみ'],
  ['midashi5080', 'ogiso-no-uta', 'をぎそのうた'],
  ['midashi5220', 'natsu-no-asa', 'なつのあさ'],
  ['midashi5320', 'sazame-yuki', 'さざめゆき'],
  ['midashi5420', 'kemuri', 'けむり'],
  ['midashi5520', 'sekiryou', 'せきれう'],
  ['midashi5620', 'kakure-numa', 'かくりぬま'],
  ['midashi5720', 'e-bayashi', 'えばやし'],
  ['midashi5820', 'suiren-no-uta', 'すゐれんのうた'],
  ['midashi5920', 'umi-no-hotori-nite', 'うみのほとりにて'],
  ['midashi6020', 'shiranu-kanata', 'しらぬかなた'],
  ['midashi6150', 'yuu-todoroki', 'ゆふとどろき'],
  ['midashi6280', 'namida-no-mon-o-yukisugite', 'なみだのもんをゆきすぎて'],
  ['midashi6380', 'asagao-hime-no-nageki', 'あさがほひめのなげき'],
  ['midashi6480', 'tsukuba-murasaki', 'つくばむらさき'],
  ['midashi6580', 'raku-no-suzurogi', 'らくのすずろぎ'],
  ['midashi6680', 'gei-no-yurusare', 'げいのゆるされ'],
  ['midashi6780', 'suzuran-no-uta', 'すずらんのうた'],
  ['midashi7060', 'san-no-yuri', 'さんのゆり'],
  ['midashi7160', 'hinageshi', 'ひなげし'],
  ['midashi7260', 'kogara-to-katsura-me', 'こがらとかつらめ'],
];

const GAIJI_IMG = /<img[^>]*class="gaiji"[^>]*\/?>/g;
const ILLUSTRATION_IMG = /<img[^>]*class="illustration"[^>]*\/?>/g;

function gaijiChar(alt) {
  const explicit = alt.match(/U\+([0-9A-F]{4,6})/i);
  if (explicit) return String.fromCodePoint(parseInt(explicit[1], 16));
  const jis = alt.match(/第\d水準(\d+)-(\d+)-(\d+)/);
  if (jis) return JIS_0213[`${jis[1]}-${jis[2]}-${jis[3]}`] ?? '';
  return '';
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`));
  return m ? m[1] : '';
}

/** Inline cleanup for one line of verse. Keeps <ruby>/<rt>, nothing else. */
function clean(text) {
  let s = text.replace(GAIJI_IMG, (tag) => gaijiChar(attr(tag, 'alt')));
  // <ruby><rb>Ｘ</rb><rp>（</rp><rt>よみ</rt><rp>）</rp></ruby> → <ruby>Ｘ<rt>よみ</rt></ruby>
  s = s.replace(
    /<ruby>\s*<rb>([\s\S]*?)<\/rb>\s*(?:<rp>[\s\S]*?<\/rp>\s*)?<rt>([\s\S]*?)<\/rt>\s*(?:<rp>[\s\S]*?<\/rp>\s*)?<\/ruby>/g,
    '<ruby>$1<rt>$2</rt></ruby>',
  );
  s = s.replace(/<span class="notes">[\s\S]*?<\/span>/g, '');
  s = s.replace(/<(?!\/?(?:ruby|rt)\b)[^>]+>/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function lines(text) {
  return text
    .split(/<br\s*\/?>/)
    .map(clean)
    .filter((l) => l.length > 0);
}

function plain(html) {
  // Count the verse only: drop <rt> readings, then every remaining tag.
  return html.replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
}

function yaml(value) {
  return `"${String(value)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')}"`;
}

// ---------------------------------------------------------------- parse

const raw = readFileSync(SOURCE);
const html = new TextDecoder('shift_jis').decode(raw);
const main = html.split('<div class="main_text">')[1].split('<div class="bibliographical_information">')[0];

const headingRe = /<h3 class="o-midashi"><a class="midashi_anchor" id="(midashi\d+)">([\s\S]*?)<\/a><\/h3>/g;
const heads = [...main.matchAll(headingRe)].map((m) => ({
  id: m[1],
  title: m[2],
  start: m.index,
  end: m.index + m[0].length,
}));

if (heads.length !== POEMS.length) {
  throw new Error(`expected ${POEMS.length} poems, found ${heads.length}`);
}

const preamble = main.slice(0, heads[0].start);

// The 挿画 sits immediately before the poem it introduces, so an image at the
// tail of one chunk belongs to the next poem.
const carried = [...preamble.matchAll(ILLUSTRATION_IMG)].map((m) => ({
  file: attr(m[0], 'src'),
  alt: attr(m[0], 'alt'),
  width: attr(m[0], 'width'),
  height: attr(m[0], 'height'),
}));
const frontMatterPlates = carried.splice(0);

const poems = heads.map((head, i) => {
  const chunk = main.slice(head.end, heads[i + 1]?.start ?? main.length);
  const plates = carried.splice(0);
  for (const m of chunk.matchAll(ILLUSTRATION_IMG)) {
    carried.push({
      file: attr(m[0], 'src'),
      alt: attr(m[0], 'alt'),
      width: attr(m[0], 'width'),
      height: attr(m[0], 'height'),
    });
  }

  const body = chunk.replace(ILLUSTRATION_IMG, '');
  const notes = [...body.matchAll(/<div class="sho1"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => lines(m[1]).join('\n'));
  const withoutNotes = body.replace(/<div class="sho1"[^>]*>[\s\S]*?<\/div>/g, '');

  // A section title is a <h4 class="naka-midashi">一</h4>; the text before the
  // first one is the poem's opening section.
  const parts = withoutNotes.split(/<h4 class="naka-midashi">([\s\S]*?)<\/h4>/);
  const sections = [];
  if (parts[0].trim()) sections.push({ title: '', lines: lines(parts[0]) });
  for (let j = 1; j < parts.length; j += 2) {
    sections.push({ title: clean(parts[j]), lines: lines(parts[j + 1] ?? '') });
  }

  const [, slug, reading] = POEMS[i];
  const starred = /<sup class="superscript">/.test(head.title);
  const title = clean(head.title).replace(/^＊/, '');

  return { order: i + 1, slug, reading, title, starred, id: head.id, sections, notes, plates };
});

// ---------------------------------------------------------------- write

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

let totalChars = 0;

for (const poem of poems) {
  let lineIndex = 0;
  const sectionMarkup = poem.sections
    .filter((s) => s.lines.length)
    .map((section) => {
      const heading = section.title ? `<h2 class="section">${section.title}</h2>\n` : '';
      const verse = section.lines
        .map((line) => `<div class="line" data-line="${lineIndex++}">${line}</div>`)
        .join('\n');
      return `<div class="stanza">\n${heading}${verse}\n</div>`;
    })
    .join('\n');

  const plateMarkup = poem.plates
    .map(
      (p) =>
        `<figure class="plate">\n<img src="%%IMG:${p.file}%%" alt="${p.alt}" width="${p.width}" height="${p.height}" loading="lazy" />\n<figcaption>${p.alt}</figcaption>\n</figure>`,
    )
    .join('\n');

  const chars = [...plain(sectionMarkup)].filter((c) => !/\s/.test(c)).length;
  totalChars += chars;

  const front = [
    '---',
    `order: ${poem.order}`,
    `slug: ${yaml(`${String(poem.order).padStart(2, '0')}-${poem.slug}`)}`,
    `title: ${yaml(poem.title)}`,
    `reading: ${yaml(poem.reading)}`,
    `title_en: ""`,
    `starred: ${poem.starred}`,
    `chars: ${chars}`,
    `source_id: ${yaml(poem.id)}`,
    ...(poem.notes.length ? ['notes:', ...poem.notes.map((n) => `  - ${yaml(n)}`)] : ['notes: []']),
    'translation_en: []',
    'cues: []',
    '---',
    '',
    ...(plateMarkup ? [plateMarkup, ''] : []),
    sectionMarkup,
    '',
  ].join('\n');

  const name = `${String(poem.order).padStart(2, '0')}-${poem.slug}.md`;
  writeFileSync(join(OUT_DIR, name), front, 'utf8');
}

console.log(`wrote ${poems.length} poems, ${totalChars} characters`);
console.log(`front matter plates: ${frontMatterPlates.map((p) => p.file).join(', ') || 'none'}`);
console.log(`dedication: ${JSON.stringify(lines(preamble.replace(ILLUSTRATION_IMG, '')))}`);
console.log(
  poems
    .filter((p) => p.plates.length)
    .map((p) => `plate → #${p.order} ${p.title}: ${p.plates.map((x) => x.file).join(', ')}`)
    .join('\n'),
);
