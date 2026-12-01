<script lang="ts">
  import { page } from '$app/state';
  import { href } from '#lib/site';

  const isEnglish = $derived(page.url.pathname.includes('/en/'));
</script>

<section class="error shell">
  <p class="label">{page.status}</p>
  <h1>{isEnglish ? 'This page is not here.' : 'この頁はありません。'}</h1>
  <p>
    {isEnglish
      ? 'The poem you were looking for may not have been set yet.'
      : 'お探しの詩は、まだ頁になっていないのかもしれません。'}
  </p>
  <a href={href(isEnglish ? '/en/poems/' : '/poems/')}>
    {isEnglish ? 'Contents' : '目次'} <span aria-hidden="true">→</span>
  </a>
</section>

<style>
  .error {
    padding-block: 6rem;
    max-width: 34rem;
  }

  .error h1 {
    font-size: var(--step-3);
    letter-spacing: 0.08em;
    margin-block: 0.6rem 1rem;
  }

  .error p {
    color: var(--ink-2);
  }

  .error a {
    display: inline-flex;
    gap: 0.6rem;
    margin-top: 2rem;
    font-size: 0.85rem;
    letter-spacing: 0.16em;
    text-decoration: none;
    border-bottom: 1px solid var(--ink);
    padding-bottom: 0.2rem;
  }

  .error a:hover {
    color: var(--shu);
    border-color: var(--shu);
  }
</style>
