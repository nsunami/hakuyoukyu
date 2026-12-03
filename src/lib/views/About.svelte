<script lang="ts">
  import { SITE, type Lang } from '#lib/site';

  let { lang }: { lang: Lang } = $props();
</script>

<section class="about shell">
  <header class="about__head">
    <h1 class="about__title">{lang === 'en' ? 'About' : 'この詩集'}</h1>
    <p class="label">{lang === 'en' ? 'About' : 'About'}</p>
  </header>

  <div class="about__body">
    {#if lang === 'ja'}
      <section>
        <h2>白羊宮</h2>
        <p>
          薄田泣菫（一八七七—一九四五）の第二詩集。一九〇六年（明治三十九年）五月、金尾文淵堂から刊行された。
          六十四篇を収める。旧字旧仮名で書かれ、難読の漢語にはルビが振られている。
        </p>
        <p>
          明治三十年代の象徴詩の言葉で、海、郷里、恋、季節が歌われる。一篇は数十行の短いものから、
          数十節にわたる長いものまで、長さも息づかいもさまざまである。
        </p>
      </section>

      <section>
        <h2>この企画</h2>
        <p>
          Nami Sunami が一篇ずつ朗読し、録音を添えて公開している。録音のできた篇から順に、
          音声がこの頁に加わっていく。急がず、一篇ずつ。
        </p>
        <p>
          縦書きを基本の組とし、横書き・ルビの有無・文字の大きさを切り替えられる。
          試訳のある篇では、英語の作業訳を開くこともできる。
        </p>
      </section>

      <section>
        <h2>出典</h2>
        <p>
          本文は<a href={SITE.aozora.text} rel="noopener">青空文庫</a>の
          <a href={SITE.aozora.card} rel="noopener">図書カード No.{SITE.aozora.cardNo}</a> によった。
        </p>
        <ul>
          <li>底本：{SITE.aozora.edition}</li>
          <li>入力：{SITE.aozora.inputter}</li>
          <li>校正：{SITE.aozora.proofreader}</li>
          <li>青空文庫での作成：{SITE.aozora.created}</li>
        </ul>
        <p class="about__small">
          青空文庫の作品を利用するにあたり、底本と入力・校正にあたった方々の名を記します。
        </p>
      </section>

      <section>
        <h2>挿画</h2>
        <p>
          満谷国四郎（一八七四—一九三六）と鹿子木孟郎（一八七四—一九四一）による本文挿画を、
          青空文庫版からそのまま収めた。
        </p>
      </section>

      <section>
        <h2>権利</h2>
        <p>
          薄田泣菫は一九四五年に没しており、本文と挿画はパブリックドメインにある。
          朗読音声は Nami Sunami による録音である。音声の利用について相談したい場合は、
          <a href="https://github.com/nsunami" rel="noopener">GitHub</a> から連絡されたい。
        </p>
      </section>

      <section>
        <h2>組版</h2>
        <p>
          SvelteKit で組み、GitHub Pages に置いている。外部のフォント配信や解析は使わず、
          読むための最小限だけを読み込む。印刷にも耐えるよう組んである。
        </p>
      </section>
    {:else}
      <section>
        <h2>Hakuyōkyū</h2>
        <p>
          The second poetry collection by Susukida Kyūkin (1877–1945), published in May 1906 by
          Kanao Bunchōdō. Sixty-four poems, written in the old orthography and kana of the Meiji
          period, with readings printed beside the difficult characters.
        </p>
        <p>
          In the symbolist language of the 1900s, the poems circle the sea, the home country,
          love, and the turning seasons. Some run to a few dozen lines; others, in many sections,
          take a long breath.
        </p>
      </section>

      <section>
        <h2>This project</h2>
        <p>
          Nami Sunami is recording the poems one at a time, and each recording joins the page as
          it is finished. Slowly, one poem at a time.
        </p>
        <p>
          The site is set vertically by default. You can switch to horizontal, hide the furigana,
          or change the text size. Where a working translation exists, it can be opened beside
          the poem.
        </p>
      </section>

      <section>
        <h2>Source</h2>
        <p>
          The text follows <a href={SITE.aozora.card} rel="noopener">Aozora Bunko card No.
          {SITE.aozora.cardNo}</a>, a volunteer-run library of public-domain Japanese literature.
        </p>
        <ul>
          <li>Copy text: {SITE.aozora.edition}</li>
          <li>Input: {SITE.aozora.inputter}</li>
          <li>Proofreading: {SITE.aozora.proofreader}</li>
          <li>Published at Aozora Bunko: {SITE.aozora.created}</li>
        </ul>
        <p class="about__small">
          Aozora Bunko asks that the copy text and the volunteers who input and proofread a work
          be credited. They are named above.
        </p>
      </section>

      <section>
        <h2>Illustrations</h2>
        <p>
          The two plates are by Minamitani Kunishirō (1874–1936) and Kanokogi Takeshirō
          (1874–1941), reproduced from the Aozora Bunko edition.
        </p>
      </section>

      <section>
        <h2>Rights</h2>
        <p>
          Susukida Kyūkin died in 1945, so the text and illustrations are in the public domain.
          The recordings are by Nami Sunami. For permission to reuse the audio, please get in
          touch via <a href="https://github.com/nsunami" rel="noopener">GitHub</a>.
        </p>
      </section>

      <section>
        <h2>Typesetting</h2>
        <p>
          Built with SvelteKit and served from GitHub Pages. No third-party fonts, no analytics:
          only what is needed to read. The pages are set to print as well.
        </p>
      </section>
    {/if}
  </div>
</section>

<style>
  .about {
    padding-block: clamp(1.75rem, 4vh, 2.75rem) 4rem;
  }

  .about__head {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding-bottom: 0.6rem;
    border-bottom: 1px solid var(--rule);
  }

  .about__title {
    font-size: var(--step-4);
    letter-spacing: 0.2em;
    line-height: 1.3;
  }

  .about__body {
    max-width: 40rem;
    padding-top: 1.6rem;
  }

  .about__body section + section {
    margin-top: 2.2rem;
  }

  .about__body h2 {
    font-size: 0.78rem;
    letter-spacing: 0.28em;
    color: var(--ink-3);
    margin-bottom: 0.7rem;
  }

  .about__body p {
    line-height: 1.9;
    color: var(--ink-2);
  }

  .about__body p + p {
    margin-top: 0.9em;
  }

  .about__body ul {
    margin: 0.6rem 0 0;
    padding-inline-start: 1.1rem;
    font-size: 0.85rem;
    line-height: 1.9;
    color: var(--ink-2);
  }

  .about__body a {
    text-decoration: underline;
    text-decoration-color: var(--rule);
  }

  .about__body a:hover {
    color: var(--shu);
  }

  .about__small {
    font-size: 0.76rem;
    color: var(--ink-3);
  }
</style>
