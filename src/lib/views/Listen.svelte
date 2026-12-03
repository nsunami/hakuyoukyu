<script lang="ts">
  import { page } from '$app/state';
  import { player } from '#lib/player.svelte';
  import { formatDuration, kanjiNumber, ordinal } from '#lib/poems';
  import { href, type Lang } from '#lib/site';
  import { ui } from '#lib/i18n';
  import type { Stats } from '#lib/list';

  let { lang, stats }: { lang: Lang; stats: Stats } = $props();

  const t = $derived(ui(lang));
  const queue = $derived(page.data.queue ?? []);

  function playAll() {
    if (!queue.length) return;
    player.select(queue[0].slug, true);
  }
</script>

<section class="listen shell">
  <header class="listen__head">
    <h1 class="listen__title">{t.listen}</h1>
    <p class="label">{lang === 'en' ? 'Listen through' : 'Listen through'}</p>
  </header>

  <div class="listen__summary">
    <button class="listen__play" type="button" onclick={playAll} disabled={!queue.length}>
      <span class="listen__play-icon" aria-hidden="true"></span>
      <span>{lang === 'en' ? 'Play all' : '全篇を再生'}</span>
    </button>
    <p class="listen__meta">
      {lang === 'en'
        ? `${stats.recorded} of ${stats.total} recorded ／ ${formatDuration(stats.runtime)}`
        : `全${kanjiNumber(stats.total)}篇 ・ 録音 ${stats.recorded} 篇 ・ ${formatDuration(stats.runtime)}`}
    </p>
  </div>

  {#if queue.length === 0}
    <p class="listen__empty">
      {lang === 'en'
        ? 'No recordings yet. The first ones will appear here.'
        : 'まだ録音がありません。最初の一篇から順に公開します。'}
    </p>
  {:else}
    <ol class="queue">
      {#each queue as track (track.slug)}
        <li>
          <button
            class="queue__row"
            type="button"
            class:is-playing={player.track?.slug === track.slug}
            onclick={() => player.select(track.slug, true)}
          >
            <span class="queue__ordinal num">
              {#if player.track?.slug === track.slug}
                {player.playing ? '▶' : '❙❙'}
              {:else}
                {lang === 'en' ? String(track.order).padStart(2, '0') : ordinal(track.order)}
              {/if}
            </span>
            <span class="queue__title">{track.title}</span>
            <span class="queue__leader" aria-hidden="true"></span>
            <span class="queue__time num">{formatDuration(track.duration)}</span>
          </button>
        </li>
      {/each}
    </ol>
  {/if}

  <a class="listen__more" href={href(lang === 'en' ? '/en/poems/' : '/poems/')}>
    {t.contents}
    <span aria-hidden="true">→</span>
  </a>
</section>

<style>
  .listen {
    padding-block: clamp(1.75rem, 4vh, 2.75rem) 4rem;
  }

  .listen__head {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding-bottom: 0.6rem;
    border-bottom: 1px solid var(--rule);
  }

  .listen__title {
    font-size: var(--step-4);
    letter-spacing: 0.2em;
    line-height: 1.3;
  }

  .listen__summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 1.1rem;
  }

  .listen__play {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    font-size: 0.85rem;
    letter-spacing: 0.14em;
    border: 1px solid var(--ink);
    padding: 0.55rem 1.1rem;
    transition: color 0.2s var(--ease), border-color 0.2s var(--ease), background 0.2s var(--ease);
  }

  .listen__play:hover:not(:disabled) {
    color: var(--paper);
    background: var(--shu);
    border-color: var(--shu);
  }

  .listen__play:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .listen__play-icon {
    width: 0;
    height: 0;
    border-block: 0.3rem solid transparent;
    border-inline-start: 0.5rem solid currentColor;
  }

  .listen__meta {
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: var(--ink-3);
  }

  .listen__empty {
    padding-block: 3rem;
    font-size: var(--step-0);
    color: var(--ink-2);
  }

  .queue {
    list-style: none;
    margin: 0;
    padding: 0;
    border-top: 1px solid var(--rule-soft);
  }

  .queue li {
    border-bottom: 1px solid var(--rule-soft);
  }

  .queue__row {
    display: grid;
    grid-template-columns: 4.4rem auto minmax(1rem, 1fr) auto;
    align-items: baseline;
    gap: 0.7rem;
    width: 100%;
    padding-block: 0.65rem;
    text-align: start;
  }

  .queue__ordinal {
    font-size: 0.72rem;
    color: var(--ink-3);
    letter-spacing: 0.06em;
  }

  .queue__title {
    font-size: 1.02rem;
    letter-spacing: 0.06em;
  }

  .queue__leader {
    border-bottom: 1px dotted var(--rule);
    transform: translateY(-0.28em);
  }

  .queue__time {
    font-size: 0.78rem;
    color: var(--ink-3);
  }

  .queue__row:hover .queue__title {
    color: var(--shu);
  }

  .queue__row.is-playing .queue__title,
  .queue__row.is-playing .queue__ordinal {
    color: var(--shu);
  }

  .listen__more {
    display: inline-flex;
    gap: 0.6rem;
    margin-top: 1.75rem;
    font-size: 0.85rem;
    letter-spacing: 0.16em;
    text-decoration: none;
    border-bottom: 1px solid var(--ink);
    padding-bottom: 0.2rem;
  }

  .listen__more:hover {
    color: var(--shu);
    border-color: var(--shu);
  }

  @media (max-width: 44rem) {
    .queue__row {
      grid-template-columns: 3.3rem auto minmax(0.75rem, 1fr) auto;
      gap: 0.5rem;
    }
  }
</style>
