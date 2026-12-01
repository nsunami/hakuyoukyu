<script lang="ts">
  import { page } from '$app/state';
  import { player } from '#lib/player.svelte';
  import { formatDuration, poemHref } from '#lib/poems';
  import { langFromPath } from '#lib/site';
  import { ui } from '#lib/i18n';

  let audio = $state<HTMLAudioElement | null>(null);

  const lang = $derived(langFromPath(page.url.pathname));
  const t = $derived(ui(lang));
  const track = $derived(player.track);
  const progress = $derived(player.duration ? (player.time / player.duration) * 100 : 0);

  $effect(() => {
    if (audio) player.attach(audio);
  });
</script>

<div class="player" class:is-live={track !== null} data-queue={player.queue.length} data-index={player.index}>
  <div class="player__progress">
    <div class="player__bar" aria-hidden="true">
      <span class="player__fill" style={`--p: ${progress}%`}></span>
    </div>
    <input
      class="player__seek"
      type="range"
      min="0"
      max={player.duration || track?.duration || 0}
      step="0.05"
      value={player.time}
      aria-label={lang === 'ja' ? '再生位置' : 'Seek'}
      oninput={(event) => player.seek(Number(event.currentTarget.value))}
    />
  </div>

  <div class="player__row shell">
    <button
      class="player__play"
      type="button"
      onclick={() => player.toggle()}
      aria-label={player.playing ? t.pause : t.play}
      aria-pressed={player.playing}
    >
      <span class="player__icon player__icon--play" aria-hidden="true"></span>
      <span class="player__icon player__icon--pause" aria-hidden="true"></span>
    </button>

    <p class="player__title">
      {#if track}
        <a class="player__name" href={poemHref(track.slug, lang)}>{track.title}</a>
      {:else}
        <span class="player__name">{lang === 'ja' ? '録音を選ぶ' : 'Choose a recording'}</span>
      {/if}
      <span class="player__time num">
        {formatDuration(player.time)} / {formatDuration(player.duration || track?.duration || 0)}
      </span>
    </p>

    <nav class="player__nav" aria-label={t.contents}>
      <button type="button" onclick={() => player.previous()} aria-label={t.previous} disabled={player.index <= 0}>
        ‹
      </button>
      <button
        type="button"
        onclick={() => player.next()}
        aria-label={t.next}
        disabled={player.index < 0 || player.index + 1 >= player.queue.length}
      >
        ›
      </button>
    </nav>
  </div>

  <audio
    bind:this={audio}
    preload="metadata"
    onloadedmetadata={() => player.onLoaded(audio?.duration ?? 0)}
    ontimeupdate={() => player.onTime(audio?.currentTime ?? 0)}
    onplay={() => (player.playing = true)}
    onpause={() => {
      player.playing = false;
      player.persist();
    }}
    onended={() => player.onEnded()}
  ></audio>
</div>

<style>
  .player {
    position: fixed;
    inset-inline: 0;
    bottom: 0;
    z-index: 30;
    background: var(--paper);
    border-top: 1px solid var(--rule);
    padding-bottom: env(safe-area-inset-bottom, 0);
    transform: translateY(110%);
    transition: transform 0.35s var(--ease);
    visibility: hidden;
  }

  .player.is-live {
    transform: translateY(0);
    visibility: visible;
  }

  .player__progress {
    position: relative;
    height: 0.9rem;
  }

  .player__progress:focus-within {
    outline: 2px solid var(--shu);
    outline-offset: -2px;
  }

  .player__bar {
    position: absolute;
    inset-inline: 0;
    top: 0.4rem;
    height: 2px;
    background: var(--rule-soft);
    pointer-events: none;
  }

  .player__fill {
    display: block;
    height: 100%;
    width: var(--p, 0%);
    background: var(--shu);
  }

  .player__seek {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    appearance: none;
    background: transparent;
  }

  .player__row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.9rem;
    padding-block: 0.5rem 0.6rem;
  }

  .player__play {
    width: 2.4rem;
    height: 2.4rem;
    border: 1px solid var(--ink);
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: var(--ink);
    transition: background 0.2s var(--ease), border-color 0.2s var(--ease), color 0.2s var(--ease);
  }

  .player__play:hover {
    border-color: var(--shu);
    color: var(--shu);
  }

  .player__play[aria-pressed='true'] {
    background: var(--shu);
    border-color: var(--shu);
    color: var(--paper);
  }

  .player__icon--play {
    width: 0;
    height: 0;
    margin-inline-start: 0.15rem;
    border-block: 0.32rem solid transparent;
    border-inline-start: 0.55rem solid currentColor;
  }

  .player__icon--pause {
    display: none;
    width: 0.55rem;
    height: 0.62rem;
    border-inline: 0.18rem solid currentColor;
  }

  .player__play[aria-pressed='true'] .player__icon--play {
    display: none;
  }

  .player__play[aria-pressed='true'] .player__icon--pause {
    display: block;
  }

  .player__title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 0.9rem;
    min-width: 0;
  }

  .player__name {
    font-size: 0.92rem;
    letter-spacing: 0.08em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-decoration: none;
  }

  .player__time {
    font-size: 0.72rem;
    letter-spacing: 0.04em;
    color: var(--ink-3);
  }

  .player__nav {
    display: flex;
    gap: 0.4rem;
    font-family: var(--serif-latin);
    font-size: 1.35rem;
    line-height: 1;
  }

  .player__nav button {
    display: grid;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    border: 1px solid transparent;
    color: var(--ink);
  }

  .player__nav button:hover:not(:disabled) {
    color: var(--shu);
    border-color: var(--rule);
  }

  .player__nav button:disabled {
    color: var(--rule);
    cursor: default;
  }

  @media (max-width: 30rem) {
    .player__name {
      max-width: 12rem;
    }

    .player__title {
      display: grid;
      gap: 0;
    }
  }
</style>
