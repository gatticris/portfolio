// Shared helpers for projects: cover images and which projects have a case study page.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { langCodes, localPath, type Lang } from '../i18n';
import { getImage } from 'astro:assets';

// Cover images, matched to projects by their "id" in the text file.
// Each project's folder has the English cover, homepage-cover.png, and one per other language,
// homepage-cover-it.png. A language without its own cover uses the English one.
const covers = import.meta.glob<{ default: ImageMetadata }>('/case-studies/*/homepage-cover*.{png,jpg,jpeg,webp}', {
  eager: true,
});
const findCover = (id: string, name: string) =>
  Object.entries(covers).find(([path]) => new RegExp(`^/case-studies/${id}/${name}\\.[a-z]+$`).test(path))?.[1].default;

export function coverFor(id: string, lang: Lang): ImageMetadata {
  const cover = findCover(id, `homepage-cover-${lang}`) ?? findCover(id, 'homepage-cover');
  if (!cover) throw new Error(`No homepage-cover image found in case-studies/${id}/`);
  return cover;
}

export type CaseStudy = CollectionEntry<'work'>;

/** 'it/yeelds' -> { lang: 'it', id: 'yeelds' } */
export const splitId = (entryId: string) => {
  const [lang, id] = entryId.split('/') as [Lang, string];
  return { lang, id };
};

/**
 * Case studies for one language, keyed by project id.
 * Drafts are shown while working on this computer, but left out of the published site.
 */
export async function caseStudies(lang: Lang): Promise<Map<string, CaseStudy>> {
  const all = await getCollection('work', (e) => import.meta.env.DEV || !e.data.draft);

  // Every case study must exist in every language (CLAUDE.md: all text in English and Italian).
  const byId = new Map<string, Set<Lang>>();
  for (const e of all) {
    const { lang: l, id } = splitId(e.id);
    byId.set(id, (byId.get(id) ?? new Set()).add(l));
  }
  for (const [id, langs] of byId) {
    const missing = langCodes.filter((l) => !langs.has(l));
    if (missing.length)
      throw new Error(`Case study "${id}" is missing in: ${missing.join(', ')} (add src/content/work/${missing[0]}/${id}.yaml)`);
  }

  return new Map(all.filter((e) => splitId(e.id).lang === lang).map((e) => [splitId(e.id).id, e]));
}

export const caseStudyPath = (id: string, lang: Lang) => localPath(`/work/${id}`, lang);

// Short reel shown over a project's picture on hover (homepage): a few pictures from its
// case study that flick by, like a GIF. Names are files in the project's case-studies folder.
// A version with "-it" before the extension is used on the Italian page when there is one.
const REELS: Record<string, string[]> = {
  homeserve: [
    '05-remote-workshop.png',
    '06-principle-peace-of-mind.png',
    '09-new-website-and-checkout.jpg',
    '13-checkout-on-phone.png',
    '15-ad-toilette-defekt.jpg',
    '02-business-cards.jpg',
  ],
  ostrom: [
    '03-user-flow.png',
    '02-neogrid-web-page.png',
    '07-devices-screen.png',
    '08-charging-tesla.jpg',
    '11-charging-statistics.png',
    '12-facebook-ad.jpg',
  ],
  metiq: [
    '02-social-no-ads.jpg',
    '04-social-pick-a-noise.jpg',
    '07-social-presets.jpg',
    '08-social-binaural-beats.jpg',
    '05-social-choose-how-long.jpg',
    '13-review-simple-and-nice.jpg',
  ],
  metrom: [
    '06-remote-workshop.png',
    '04-chain-selector.png',
    '05-date-picker.png',
    '08-new-campaign-builder.png',
    '10-setting-rewards.png',
  ],
  yeelds: [
    '04-sketches-planet.png',
    '02-brand-board.jpg',
    '05-rabbit-tshirt.png',
    '07-rabbit-curious.png',
    '13-dashboard.jpg',
    '16-morpho-yield-page.jpg',
  ],
};

const reelImages = import.meta.glob<{ default: ImageMetadata }>('/case-studies/*/*.{png,jpg,jpeg}', { eager: true });

export type ReelFrame = { src: string; width: number; height: number };

/** The reel's pictures, made smaller for the web (they show at most about 800px wide). */
export async function reelFor(id: string, lang: Lang): Promise<ReelFrame[] | undefined> {
  const names = REELS[id];
  if (!names) return undefined;
  return Promise.all(
    names.map(async (name) => {
      const local = name.replace(/\.(\w+)$/, `-${lang}.$1`);
      const found = Object.entries(reelImages).find(([path]) =>
        new RegExp(`^/case-studies/${id}/${local.replace(/\.\w+$/, '')}\\.(png|jpe?g)$`).test(path),
      ) ?? Object.entries(reelImages).find(([path]) => path === `/case-studies/${id}/${name}`);
      if (!found) throw new Error(`Reel picture "${name}" not found in case-studies/${id}/`);
      const img = await getImage({ src: found[1].default, width: Math.min(found[1].default.width, 1000), format: 'webp' });
      return { src: img.src, width: img.attributes.width as number, height: img.attributes.height as number };
    }),
  );
}
