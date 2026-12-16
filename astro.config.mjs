// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gattic.work',
  // Pages are saved as work/metrom.html, so their address is /work/metrom, with no slash at the end.
  build: { format: 'preserve' },
  devToolbar: { enabled: false },
  i18n: {
    locales: ['en', 'it'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
