// The picture shown when a page is shared on LinkedIn, WhatsApp and so on: 1200 x 630, JPEG.
// Case studies use their homepage cover in the page's language, cropped to that shape.
// The homepages (and any page without its own picture) use src/assets/share/home-<lang>.jpg.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n';

const homes = import.meta.glob<{ default: ImageMetadata }>('../assets/share/home-*.jpg', { eager: true });
const size = { width: 1200, height: 630 };

export async function shareImage(lang: Lang, cover?: ImageMetadata) {
  const src = cover ?? homes[`../assets/share/home-${lang}.jpg`]?.default;
  if (!src) throw new Error(`No share picture: src/assets/share/home-${lang}.jpg is missing`);
  const { src: url } = await getImage({ src, ...size, fit: 'cover', format: 'jpg', quality: 82 });
  return { src: url, ...size };
}
