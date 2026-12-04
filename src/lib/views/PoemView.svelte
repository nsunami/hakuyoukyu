<script lang="ts">
  import { onMount } from 'svelte';
  import { player } from '#lib/player.svelte';
  import { prefs, SIZE_LABEL, SIZE_SCALE } from '#lib/prefs.svelte';
  import { href, type Lang } from '#lib/site';
  import { ui } from '#lib/i18n';
  import { audioFor, formatDuration, ordinal, poemHref } from '#lib/poems';
  import type { Link } from '#lib/list';
  import type { Poem } from '#lib/types';

  interface Props {
    poem: Poem;
    prev: Link | null;
    next: Link | null;
    lang: Lang;
  }

  let { poem, prev, next, lang }: Props = $props();

  const t = $derived(ui(lang));
  const audio = $derived(audioFor(poem.slug));
  const hasTranslation = $derived(poem.translation_en.length > 0);
  const hasNotes = $derived(poem.notes.length > 0);

  const asset = (html: string) =>
    html.replace(/%%IMG:([^%]+)%%/g, (_match, file: string) => href(`/images/${file}`));

  const raw = $derived(poem.body ?? '');
  const platePattern = /<figure class="plate">[\s\S]*?<\/figure>/g;
  const plates = $derived([...raw.matchAll(platePattern)].map((match) => asset(match[0])));
  const verse = $derived(asset(raw.replace(platePattern, '')));

  let verseEl = $state<HTMLDivElement | null>(null);
  const isCurrent = $derived(player.track?.slug === poem.slug);
  const synced = $derived(isCurrent && player.time > 0);
  const sizeLabel = $derived(lang === 'en' ? `Text ${prefs.size.toUpperCase()}` : SIZE_LABEL[prefs.size]);

  let attempted = false;

  // Some iOS browsers (Orion, Chrome, Brave) resize the web view as their
  // toolbar hides, so every viewport unit changes while scrolling. In vertical
  // writing the verse height is the column length: following that would re-wrap
  // the poem mid-scroll and lose the reader's place. Measure once and hold it.
  function measureVerseHeight(): void {
    const el = verseEl;
    if (!el || prefs.writing !== 'vertical') {
      el?.style.removeProperty('--verse-height');
      return;
    }

    // Same 20–37rem bounds as the CSS fallback, from the visible viewport.
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    const height = Math.max(320, Math.min(viewport * 0.56, 592));
    el.style.setProperty('--verse-height', `${Math.round(height)}px`);
  }

  $effect(() => {
    // A different poem title changes the height of everything above the verse.
    poem.slug;
    prefs.writing;
    measureVerseHeight();
  });

  onMount(() => {
    let width = window.innerWidth;

    // Only a width change (rotation, desktop resize) may re-measure. Height
    // changes are the toolbar moving and must not reach the verse.
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      measureVerseHeight();
    };

    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  });

  // Select as soon as the queue is available, whichever mounts first.
  $effect(() => {
    if (attempted) return;
    if (player.playing) {
      attempted = true;
      return;
    }
    if (!player.queue.length) return;
    attempted = true;
    player.select(poem.slug);
  });

  // Follow the recording: mark the line being read and keep it in view.
  $effect(() => {
    const line = player.activeLine;
    const el = verseEl;
    const current = isCurrent;
    if (!el) return;

    for (const node of el.querySelectorAll<HTMLElement>('.line')) node.removeAttribute('data-active');
    if (line < 0 || !current) return;

    const node = el.querySelectorAll<HTMLElement>('.line')[line];
    if (!node) return;
    node.setAttribute('data-active', '');

    const view = el.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const margin = 32;
    const outOfView =
      prefs.writing === 'vertical'
        ? rect.right < view.left + margin || rect.left > view.right - margin
        : rect.top < view.top + margin || rect.bottom > view.bottom - margin;
    if (outOfView) node.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  });

  // Return to the first column whenever the reading direction changes.
  $effect(() => {
    const mode = prefs.writing;
    const el = verseEl;
    if (!el) return;
    requestAnimationFrame(() => {
      if (mode === 'vertical') {
        const first = el.querySelector<HTMLElement>('.line');
        if (!first) return;
        const view = el.getBoundingClientRect();
        const rect = first.getBoundingClientRect();
        // Movement is relative, so this holds under either scrollLeft convention.
        const delta = rect.right - view.right;
        if (Math.abs(delta) > 1) el.scrollBy({ left: delta });
      } else {
        el.scrollTo({ top: 0 });
      }
    });
  });

  function onWheel(event: WheelEvent) {
    const el = verseEl;
    if (!el || prefs.writing !== 'vertical') return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    if (el.scrollWidth <= el.clientWidth) return;
    const before = el.scrollLeft;
    el.scrollBy({ left: -event.deltaY });
    if (el.scrollLeft !== before) event.preventDefault();
  }
</script>

<article class="poem shell">
  <nav class="poem__crumb">
    <a href={href(lang === 'en' ? '/en/poems/' : '/poems/')}>{t.contents}</a>
  </nav>

  <header class="poem__head">
    <p class="poem__ordinal">{lang === 'en' ? `Poem ${poem.order}` : ordinal(poem.order)}</p>
    <h1 class="poem__title">{poem.title}</h1>
    <p class="poem__reading">{poem.reading}</p>
    {#if poem.title_en}
      <p class="poem__title-en">{poem.title_en}</p>
    {/if}
  </header>

  <div class="toolbar">
    <div class="toolbar__group">
      <button
        type="button"
        onclick={() => prefs.toggleWriting()}
        aria-pressed={prefs.writing === 'vertical'}
      >
        {prefs.writing === 'vertical'
          ? lang === 'en' ? 'Vertical' : '縦書き'
          : lang === 'en' ? 'Horizontal' : '横書き'}
      </button>
      <button type="button" onclick={() => prefs.toggleFurigana()} aria-pressed={prefs.furigana}>
        {lang === 'en' ? 'Furigana' : 'ルビ'}
      </button>
      <button
        type="button"
        onclick={() => prefs.setTranslation(!prefs.translation)}
        aria-pressed={prefs.translation}
        disabled={!hasTranslation}
        title={hasTranslation ? '' : lang === 'en' ? 'Translation in progress' : '試訳は準備中です'}
      >
        {lang === 'en' ? 'Translation' : '試訳'}
      </button>
    </div>
    <div class="toolbar__group">
      <button type="button" onclick={() => prefs.cycleSize()} aria-pressed={prefs.size !== 'm'}>
        {sizeLabel}
      </button>
    </div>
  </div>

  {#each plates as plate}
    <div>{@html plate}</div>
  {/each}

  <div
    class="verse"
    bind:this={verseEl}
    data-synced={synced ? 'true' : undefined}
    style={`--verse-scale: ${SIZE_SCALE[prefs.size]}`}
    onwheel={onWheel}
  >
    {@html verse}
  </div>

  {#if hasTranslation && prefs.translation}
    <section class="translation" aria-label={t.translation}>
      <h2 class="label mark">{t.translation}</h2>
      <div class="translation__body">
        {#each poem.translation_en as paragraph}
          <p>{paragraph}</p>
        {/each}
      </div>
      <p class="translation__note">
        {lang === 'en'
          ? 'A working translation, kept close to the Japanese word order. The recording is in Japanese.'
          : '試訳は語順を原文に寄せた作業訳です。朗読は日本語のみです。'}
      </p>
    </section>
  {/if}

  {#if hasNotes}
    <aside class="poem__notes">
      <h2 class="label">{t.notes}</h2>
      <ul>
        {#each poem.notes as note}
          <li>{note}</li>
        {/each}
      </ul>
    </aside>
  {/if}

  <nav class="poem__pager" aria-label={lang === 'en' ? 'Previous and next poems' : '前後の詩'}>
    {#if prev}
      <a class="poem__pager-prev" href={poemHref(prev.slug, lang)}>
        <span class="label">{t.previous}</span>
        <span>{prev.title}</span>
      </a>
    {:else}
      <span></span>
    {/if}

    <a class="poem__pager-index" href={href(lang === 'en' ? '/en/poems/' : '/poems/')}>
      {t.contents}
    </a>

    {#if next}
      <a class="poem__pager-next" href={poemHref(next.slug, lang)}>
        <span class="label">{t.next}</span>
        <span>{next.title}</span>
      </a>
    {:else}
      <span></span>
    {/if}
  </nav>

  {#if audio}
    <noscript>
      <audio controls preload="metadata" src={href(`/audio/${audio.file}`)}></audio>
    </noscript>
  {:else}
    <p class="silent-note">
      {lang === 'en' ? 'The recording for this poem is still to come.' : 'この篇の録音はまだありません。'}
    </p>
  {/if}
</article>
