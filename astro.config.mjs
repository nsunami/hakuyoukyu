import { defineConfig } from 'astro/config';

// Project page: https://nsunami.github.io/hakuyoukyu/
export default defineConfig({
  site: 'https://nsunami.github.io',
  base: '/hakuyoukyu',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
});
