<script lang="ts">
  import Listen from '#lib/views/Listen.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import type { Stats } from '#lib/list';

  let { data }: { data: { stats: Stats } } = $props();
</script>

<Seo
  lang="ja"
  path="/listen/"
  title="通しで聴く"
  description="薄田泣菫『白羊宮』の朗読を、録音のできた篇から順に続けて聴く。"
/>
<Listen lang="ja" stats={data.stats} />
