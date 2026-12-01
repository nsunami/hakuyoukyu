<script lang="ts">
  import Cover from '#lib/views/Cover.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { Stats } from '#lib/list';

  let { data }: { data: { stats: Stats } } = $props();
</script>

<Seo
  lang="ja"
  path="/"
  title="白羊宮"
  description="薄田泣菫『白羊宮』全六十四篇。朗読を聴きながら読む、詩集のための小さな書物。"
/>
<Cover lang="ja" stats={data.stats} />
