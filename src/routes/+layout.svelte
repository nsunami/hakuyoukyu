<script lang="ts">
  import '../app.css';
  import { untrack, type Snippet } from 'svelte';
  import { page } from '$app/state';
  import Header from '#lib/components/Header.svelte';
  import PlayerBar from '#lib/components/PlayerBar.svelte';
  import { player } from '#lib/player.svelte';
  import { prefs } from '#lib/prefs.svelte';
  import { langFromPath } from '#lib/site';
  import type { Stats } from '#lib/list';
  import type { Track } from '#lib/types';

  let {
    data,
    children,
  }: { data: { queue: Track[]; stats: Stats }; children: Snippet } = $props();

  prefs.init();

  // Set during initialisation, not in an effect: a poem page selects its track
  // from onMount and the queue must already be there.
  untrack(() => player.setQueue(data.queue));

  if (typeof window !== 'undefined') {
    (window as unknown as { __hakuyoukyu: unknown }).__hakuyoukyu = { player };
  }

  const lang = $derived(langFromPath(page.url.pathname));

  $effect(() => {
    document.documentElement.lang = lang;
  });
</script>

<a class="skip-link" href="#main">{lang === 'ja' ? '本文へ' : 'Skip to text'}</a>
<Header />
<main id="main">
  {@render children()}
</main>
<PlayerBar />
