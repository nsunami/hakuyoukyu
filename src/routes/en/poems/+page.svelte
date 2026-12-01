<script lang="ts">
  import Contents from '#lib/views/Contents.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { ListItem, Stats } from '#lib/list';

  let { data }: { data: { list: ListItem[]; stats: Stats } } = $props();
</script>

<Seo
  lang="en"
  path="/poems/"
  title="Contents"
  description="All sixty-four poems in Susukida Kyūkin’s Hakuyōkyū, with running times for the recordings."
/>
<Contents lang="en" list={data.list} stats={data.stats} />
