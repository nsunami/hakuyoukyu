<script lang="ts">
  import '../app.css';
  import type { Snippet } from 'svelte';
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

  $effect(() => {
    player.setQueue(data.queue);
  });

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
