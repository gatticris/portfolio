// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gattic.work',
  // Pages are saved as work/metrom.html, so their address is /work/metrom, with no slash at the end.
  build: { format: 'preserve' },
  devToolbar: { enabled: false },
  // AVIF effort 3 instead of the default 4: about 3x faster to build on Cloudflare
  // (the first online build took 14 minutes), files only about 3% larger.
  image: {
    service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 3 } } },
  },
  i18n: {
    locales: ['en', 'it'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
