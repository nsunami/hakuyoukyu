<script lang="ts">
  import Listen from '#lib/views/Listen.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { Stats } from '#lib/list';

  let { data }: { data: { stats: Stats } } = $props();
</script>

<Seo
  lang="en"
  path="/listen/"
  title="Listen through"
  description="The recordings of Hakuyōkyū, played in order as they are finished."
/>
<Listen lang="en" stats={data.stats} />
