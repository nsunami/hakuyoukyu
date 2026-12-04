<script lang="ts">
  import { href, SITE, type Lang } from '#lib/site';
  import { ui } from '#lib/i18n';
  import { formatDuration } from '#lib/poems';
  import type { Stats } from '#lib/list';

  let { lang, stats }: { lang: Lang; stats: Stats } = $props();

  const t = $derived(ui(lang));
  const runtime = $derived(formatDuration(stats.runtime));
</script>

<section class="cover shell">
  <div class="cover__colophon">
    <span class="label">{lang === 'en' ? '1906' : '明治三十九年'}</span>
    <span class="label">{lang === 'en' ? 'Kanao Bunchōdō' : SITE.publisher}</span>
  </div>

  <figure class="cover__plate">
    <img
      src={href('/images/fig50558_01.png')}
      alt={lang === 'en' ? 'Illustration from the collection' : 'わがゆく海の挿画'}
      width="380"
      height="258"
    />
    <figcaption>{lang === 'en' ? 'Illustration' : '挿画'}</figcaption>
  </figure>

  <div class="cover__titles">
    <p class="cover__reading">はくようきゅう</p>
    <h1 class="cover__title">白羊宮</h1>
    <p class="cover__author">{SITE.author}</p>
    <p class="cover__author-reading">
      {lang === 'en' ? 'Hakuyōkyū · Susukida Kyūkin' : SITE.authorReading}
    </p>
  </div>

  <div class="cover__foot">
    <p class="cover__meta">
      <span>{lang === 'en' ? 'Sixty-four poems' : '全六十四篇'}</span>
      <span class="cover__dot">・</span>
      <span>{t.readBy} {SITE.reader}</span>
    </p>
    <p class="cover__state">
      {#if stats.recorded > 0}
        {lang === 'en'
          ? `${stats.recorded} recorded ／ ${runtime}`
          : `録音済み ${stats.recorded} 篇 ／ 収録 ${runtime}`}
      {:else}
        {lang === 'en' ? 'Published poem by poem' : '第一篇より随時公開'}
      {/if}
    </p>
    <a class="cover__cta" href={href(lang === 'en' ? '/en/poems/' : '/poems/')}>
      <span>{t.read}</span>
      <span class="cover__arrow" aria-hidden="true">{lang === 'en' ? '↓' : '→'}</span>
    </a>
  </div>
</section>

<style>
  .cover {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto 1fr auto;
    grid-template-areas:
      'colophon titles'
      'plate titles'
      'foot foot';
    gap: 0 clamp(1.5rem, 4vw, 4rem);
    min-height: calc(100svh - 4.5rem);
    padding-block: clamp(1.5rem, 4vh, 3rem);
    align-items: start;
  }

  .cover__colophon {
    grid-area: colophon;
    display: flex;
    gap: 1.4rem;
    padding-block: 0.2rem;
  }

  .cover__colophon .label {
    font-size: 0.68rem;
    letter-spacing: 0.24em;
  }

  .cover__plate {
    grid-area: plate;
    align-self: center;
    justify-self: start;
    max-width: 15.5rem;
    margin: 0;
  }

  .cover__plate img {
    display: block;
    width: 100%;
    filter: sepia(0.08);
    opacity: 0.92;
  }

  .cover__plate figcaption {
    margin-top: 0.6rem;
    padding-top: 0.45rem;
    border-top: 1px solid var(--rule-soft);
    font-size: 0.7rem;
    letter-spacing: 0.12em;
    color: var(--ink-3);
  }

  .cover__titles {
    grid-area: titles;
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: auto 1fr;
    justify-content: end;
    align-items: start;
    column-gap: clamp(0.9rem, 2vw, 1.8rem);
    padding-block: clamp(0.5rem, 2vh, 2rem);
    min-height: 0;
  }

  .cover__title {
    writing-mode: vertical-rl;
    font-size: clamp(3rem, 9vw, 6.2rem);
    line-height: 1;
    letter-spacing: 0.14em;
    grid-row: 1 / 3;
    color: var(--ink);
  }

  .cover__reading {
    writing-mode: vertical-rl;
    font-size: 0.7rem;
    letter-spacing: 0.42em;
    color: var(--ink-3);
    padding-top: 0.6rem;
    grid-row: 1;
    grid-column: 1;
  }

  .cover__author {
    writing-mode: vertical-rl;
    font-size: clamp(0.95rem, 1.4vw, 1.2rem);
    letter-spacing: 0.34em;
    grid-row: 2;
    grid-column: 1;
    align-self: end;
    padding-bottom: 2.4rem;
  }

  .cover__author-reading {
    grid-column: 2;
    grid-row: 2;
    align-self: end;
    padding-bottom: 1.1rem;
    padding-inline-start: 0.4rem;
    font-family: var(--serif-latin);
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }

  .cover__foot {
    grid-area: foot;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.4rem 1.6rem;
    padding-top: clamp(1.5rem, 4vh, 2.5rem);
    border-top: 1px solid var(--rule);
  }

  .cover__meta {
    display: flex;
    gap: 0.5rem;
    font-size: 0.85rem;
    letter-spacing: 0.1em;
    color: var(--ink-2);
  }

  .cover__dot {
    color: var(--ink-3);
  }

  .cover__state {
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    color: var(--ink-3);
  }

  .cover__cta {
    margin-inline-start: auto;
    display: inline-flex;
    align-items: baseline;
    gap: 0.7rem;
    font-size: 0.95rem;
    letter-spacing: 0.2em;
    border-bottom: 1px solid var(--ink);
    padding-bottom: 0.25rem;
    text-decoration: none;
    transition: color 0.25s var(--ease), border-color 0.25s var(--ease);
  }

  .cover__cta:hover {
    color: var(--shu);
    border-color: var(--shu);
  }

  .cover__arrow {
    font-family: var(--serif-latin);
    transition: transform 0.3s var(--ease);
  }

  .cover__cta:hover .cover__arrow {
    transform: translateX(0.25rem);
  }

  @media (max-width: 48rem) {
    .cover {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 1.25rem;
      min-height: calc(100svh - 7.5rem);
      padding-block: 1.25rem 1.75rem;
    }

    .cover__colophon {
      justify-content: space-between;
    }

    .cover__titles {
      display: flex;
      align-items: flex-start;
      justify-content: center;
      gap: 1.2rem;
      padding-block: 0.5rem;
      flex: 1;
      min-height: 16rem;
    }

    .cover__title {
      font-size: clamp(2.6rem, 14vw, 4rem);
    }

    .cover__reading {
      padding-top: 0.2rem;
    }

    .cover__author {
      align-self: flex-end;
      padding-bottom: 1.5rem;
    }

    .cover__author-reading {
      display: none;
    }

    .cover__plate {
      align-self: flex-end;
      max-width: 9.5rem;
      margin: 0;
    }

    .cover__plate figcaption {
      text-align: right;
    }

    .cover__foot {
      display: grid;
      gap: 0.45rem;
      padding-top: 1rem;
    }

    .cover__cta {
      margin-inline-start: 0;
      margin-top: 0.4rem;
      justify-self: start;
    }
  }

  @media (max-width: 30rem) {
    .cover__plate {
      display: none;
    }
  }
</style>
