// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gattic.work',
  devToolbar: { enabled: false },
  i18n: {
    locales: ['en', 'it'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
