<script lang="ts">
  import Cover from '#lib/views/Cover.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { Stats } from '#lib/list';

  let { data }: { data: { stats: Stats } } = $props();
</script>

<Seo
  lang="en"
  path="/"
  title="Hakuyōkyū"
  description="Susukida Kyūkin’s Hakuyōkyū (1906), sixty-four poems, read aloud in Japanese."
/>
<Cover lang="en" stats={data.stats} />
