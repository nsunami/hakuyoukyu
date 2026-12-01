<script lang="ts">
  import { onMount } from 'svelte';
  import { formatDuration, ordinal, poemHref } from '#lib/poems';
  import { href, type Lang } from '#lib/site';
  import { ui } from '#lib/i18n';
  import type { ListItem, Stats } from '#lib/list';

  let { lang, list, stats }: { lang: Lang; list: ListItem[]; stats: Stats } = $props();

  const t = $derived(ui(lang));
  const runtime = $derived(formatDuration(stats.runtime));

  let heard = $state<string[]>([]);
  let started = $state<string[]>([]);

  onMount(() => {
    const done: string[] = [];
    const begun: string[] = [];
    for (const item of list) {
      try {
        if (localStorage.getItem(`hakuyoukyu:heard:${item.slug}`)) done.push(item.slug);
        if (Number(localStorage.getItem(`hakuyoukyu:at:${item.slug}`) ?? '') > 0) begun.push(item.slug);
      } catch {}
    }
    heard = done;
    started = begun;
  });
</script>

<section class="contents shell">
  <header class="contents__head">
    <h1 class="contents__title">{t.contents}</h1>
    <p class="label">{lang === 'en' ? 'Contents' : 'Contents'}</p>
  </header>

  <p class="contents__stats">
    <span>{t.poems}</span>
    <span class="contents__sep" aria-hidden="true">・</span>
    <span>{lang === 'en' ? `${stats.recorded} recorded` : `録音 ${stats.recorded} 篇`}</span>
    {#if stats.recorded > 0}
      <span class="contents__sep" aria-hidden="true">・</span>
      <span>{runtime}</span>
    {/if}
  </p>

  <ol class="toc">
    {#each list as item (item.slug)}
      <li
        class="toc__item"
        data-heard={heard.includes(item.slug) ? '' : undefined}
        data-started={started.includes(item.slug) && !heard.includes(item.slug) ? '' : undefined}
      >
        <a class="toc__row" href={poemHref(item.slug, lang)}>
          <span class="toc__ordinal num">
            {lang === 'en' ? String(item.order).padStart(2, '0') : ordinal(item.order)}
          </span>
          <span class="toc__cell">
            <span class="toc__title">
              {item.title}{#if item.starred}<span class="toc__star" aria-hidden="true">＊</span>{/if}
            </span>
            {#if lang === 'en' && item.titleEn}
              <span class="toc__en">{item.titleEn}</span>
            {/if}
          </span>
          {#if lang === 'ja'}
            <span class="toc__reading">{item.reading}</span>
          {/if}
          <span class="toc__leader" aria-hidden="true"></span>
          <span class="toc__meta num">
            {item.duration ? formatDuration(item.duration) : '—'}
          </span>
        </a>
      </li>
    {/each}
  </ol>

  <a class="contents__cta" href={href(lang === 'en' ? '/en/listen/' : '/listen/')}>
    {t.listen}
    <span aria-hidden="true">→</span>
  </a>
</section>

<style>
  .contents {
    padding-block: clamp(1.75rem, 4vh, 2.75rem) 4rem;
  }

  .contents__head {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding-bottom: 0.6rem;
    border-bottom: 1px solid var(--rule);
  }

  .contents__title {
    font-size: var(--step-4);
    letter-spacing: 0.24em;
    line-height: 1.3;
  }

  .contents__stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    padding-block: 0.9rem;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: var(--ink-3);
  }

  .contents__sep {
    color: var(--rule);
  }

  .toc {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .toc__item {
    border-bottom: 1px solid var(--rule-soft);
  }

  .toc__row {
    display: grid;
    grid-template-columns: 4.4rem auto auto minmax(1rem, 1fr) auto;
    align-items: baseline;
    gap: 0.7rem;
    padding-block: 0.62rem;
    text-decoration: none;
  }

  .toc__ordinal {
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    color: var(--ink-3);
    white-space: nowrap;
  }

  .toc__ordinal::after {
    content: '';
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-inline-start: 0.5em;
    border: 1px solid var(--shu);
    border-radius: 50%;
    vertical-align: 0.1em;
    opacity: 0;
  }

  .toc__item[data-started] .toc__ordinal::after {
    opacity: 0.65;
  }

  .toc__item[data-heard] .toc__ordinal::after {
    background: var(--shu);
    opacity: 1;
  }

  .toc__cell {
    display: grid;
    gap: 0.05rem;
  }

  .toc__title {
    font-size: 1.05rem;
    letter-spacing: 0.06em;
    transition: color 0.2s var(--ease);
  }

  .toc__star {
    font-size: 0.6em;
    color: var(--shu);
    vertical-align: 0.5em;
    margin-inline-start: 0.2em;
  }

  .toc__en {
    font-family: var(--serif-latin);
    font-style: italic;
    font-size: 0.72rem;
    letter-spacing: 0.02em;
    color: var(--ink-3);
  }

  .toc__reading {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    color: var(--ink-3);
    white-space: nowrap;
  }

  .toc__leader {
    border-bottom: 1px dotted var(--rule);
    transform: translateY(-0.28em);
  }

  .toc__meta {
    font-size: 0.78rem;
    color: var(--ink-3);
    white-space: nowrap;
  }

  .toc__row:hover .toc__title {
    color: var(--shu);
  }

  .toc__row:hover .toc__leader {
    border-color: var(--shu);
  }

  .contents__cta {
    display: inline-flex;
    gap: 0.6rem;
    margin-top: 2rem;
    font-size: 0.85rem;
    letter-spacing: 0.16em;
    text-decoration: none;
    border-bottom: 1px solid var(--ink);
    padding-bottom: 0.2rem;
  }

  .contents__cta:hover {
    color: var(--shu);
    border-color: var(--shu);
  }

  @media (max-width: 44rem) {
    .toc__row {
      grid-template-columns: 3.3rem auto minmax(0.75rem, 1fr) auto;
      gap: 0.5rem;
    }

    .toc__reading {
      display: none;
    }

    .toc__title {
      font-size: 1rem;
    }
  }
</style>
