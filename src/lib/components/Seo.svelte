<script lang="ts">
  import { absolute, locale, SITE, type Lang } from '#lib/site';

  interface Props {
    lang: Lang;
    path: string;
    title: string;
    description: string;
    image?: string | null;
  }

  let { lang, path, title, description, image = null }: Props = $props();

  const fullTitle = $derived(
    path === '/' || path === '/en/'
      ? `${SITE.title} — ${SITE.author}`
      : `${title} — ${SITE.title}`,
  );
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={absolute(lang === 'en' ? `/en${path}` : path)} />
  <link rel="alternate" hreflang="ja" href={absolute(path)} />
  <link rel="alternate" hreflang="en" href={absolute(`/en${path}`)} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={SITE.title} />
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={absolute(lang === 'en' ? `/en${path}` : path)} />
  <meta property="og:locale" content={lang === 'ja' ? 'ja_JP' : 'en_US'} />
  {#if image}
    <meta property="og:image" content={absolute(image)} />
  {/if}
  <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
</svelte:head>
