<script lang="ts">
  import { page } from '$app/state';
  import { langFromPath, locale, pathWithoutBase, switchLocale, SITE, type Lang } from '#lib/site';
  import { ui } from '#lib/i18n';
  import { prefs } from '#lib/prefs.svelte';

  const lang = $derived(langFromPath(page.url.pathname));
  const path = $derived(pathWithoutBase(page.url.pathname));
  const t = $derived(ui(lang));
  const other: Lang = $derived(lang === 'ja' ? 'en' : 'ja');

  const nav = $derived([
    { path: '/poems/', label: t.contents },
    { path: '/listen/', label: t.listen },
    { path: '/about/', label: t.about },
  ]);
</script>

<header class="site-header">
  <div class="shell site-header__inner">
    <a class="wordmark" href={locale(lang, '/')}>
      <span class="wordmark__title">{SITE.title}</span>
      <span class="wordmark__author">{SITE.author}</span>
    </a>

    <nav class="site-nav" aria-label={t.contents}>
      {#each nav as item (item.path)}
        <a
          href={locale(lang, item.path)}
          aria-current={path === item.path ? 'page' : undefined}
        >
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="site-tools">
      <a class="site-tools__lang" href={switchLocale(other, path)} lang={other} hreflang={other}>
        {t.language}
      </a>
      <button
        class="site-tools__theme"
        type="button"
        onclick={() => prefs.toggleTheme()}
        aria-label={lang === 'ja' ? '紙と夜を切り替える' : 'Switch between paper and night'}
        aria-pressed={prefs.theme === 'night'}
      >
        <span aria-hidden="true">◐</span>
      </button>
    </div>
  </div>
</header>

<style>
  .site-header {
    border-bottom: 1px solid var(--rule);
  }

  .site-header__inner {
    display: flex;
    align-items: baseline;
    gap: 1.5rem;
    padding-block: 0.95rem 0.85rem;
  }

  .wordmark {
    display: flex;
    align-items: baseline;
    gap: 0.7rem;
    margin-inline-end: auto;
    text-decoration: none;
  }

  .wordmark__title {
    font-size: 1.05rem;
    letter-spacing: 0.32em;
  }

  .wordmark__author {
    font-size: 0.72rem;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }

  .wordmark:hover .wordmark__title {
    color: var(--shu);
  }

  .site-nav {
    display: flex;
    gap: 1.4rem;
    font-size: 0.83rem;
    letter-spacing: 0.12em;
    color: var(--ink-2);
  }

  .site-nav a {
    text-decoration: none;
  }

  .site-nav a[aria-current='page'] {
    color: var(--shu);
  }

  .site-tools {
    display: flex;
    align-items: baseline;
    gap: 0.9rem;
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    color: var(--ink-3);
  }

  .site-tools__lang {
    border-bottom: 1px solid var(--rule);
    padding-bottom: 0.1em;
    text-decoration: none;
  }

  .site-tools__theme {
    font-size: 0.9rem;
    line-height: 1;
    color: var(--ink-3);
  }

  .site-tools__theme:hover,
  .site-tools__lang:hover {
    color: var(--shu);
  }

  @media (max-width: 40rem) {
    .site-header__inner {
      flex-wrap: wrap;
      gap: 0.65rem 1rem;
      padding-block: 0.8rem;
    }

    .wordmark__author {
      display: none;
    }

    .site-nav {
      order: 3;
      width: 100%;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.78rem;
    }

    .site-tools {
      margin-inline-start: 0;
    }
  }
</style>
