<script lang="ts">
  import Contents from '#lib/views/Contents.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { ListItem, Stats } from '#lib/list';

  let { data }: { data: { list: ListItem[]; stats: Stats } } = $props();
</script>

<Seo
  lang="ja"
  path="/poems/"
  title="目次"
  description="薄田泣菫『白羊宮』全六十四篇の目次。録音済みの篇には収録時間を添える。"
/>
<Contents lang="ja" list={data.list} stats={data.stats} />
