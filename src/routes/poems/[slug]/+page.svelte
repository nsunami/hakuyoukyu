<script lang="ts">
  import PoemView from '#lib/views/PoemView.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { href } from '#lib/site';
  import { ordinal } from '#lib/poems';
  import type { Link } from '#lib/list';
  import type { Poem } from '#lib/types';

  let { data }: { data: { poem: Poem; prev: Link | null; next: Link | null } } = $props();

  const description = $derived(`${ordinal(data.poem.order)}「${data.poem.title}」${
    data.poem.title_en ? `（${data.poem.title_en}）` : ''
  }。薄田泣菫『白羊宮』。`);
</script>

<Seo
  lang="ja"
  path={`/poems/${data.poem.slug}/`}
  title={data.poem.title}
  description={description}
  image={href('/images/fig50558_01.png')}
/>
<PoemView poem={data.poem} prev={data.prev} next={data.next} lang="ja" />
