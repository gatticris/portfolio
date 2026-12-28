// Shared helpers for projects: cover images and which projects have a case study page.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { langCodes, localPath, type Lang } from '../i18n';
import { getImage } from 'astro:assets';
import { videoFor } from './video';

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
    '10-website-pages.png',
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
    '02-social-metiq.jpg',
    '05-social-pick-a-noise.jpg',
    '04-social-mix-everything.jpg',
    '07-social-binaural-beats.jpg',
    '08b-social-choose-how-long.jpg',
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
    '07-rabbit-curious.png',
    '05-rabbit-tshirt.png',
    '06-rabbit-social-post.png',
    '08-planet-tshirt.png',
    '09-planet-stickers.png',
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

// Video from the case study that plays in the pop-out on hover (homepage), when the project has one.
// A version with "-it" before ".mp4" is used on the Italian page when there is one, and a sharper
// copy made for the hover, "<name>-hover.mp4", when there is one (the still frame stays the same).
const CLIPS: Record<string, string> = {
  homeserve: 'homeserve/12-checkout-steps.mp4',
  ostrom: 'ostrom/10-neogrid-flow.mp4',
  metiq: 'metiq/24-one-mix.mp4',
  metrom: 'metrom/07-creating-a-campaign.mp4',
};

export type Clip = { src: string; poster?: string };

// Projects whose top card, in the hover pop-out, sits in front of the cover instead of behind it.
export const topInFront = (id: string) => ['metiq', 'yeelds'].includes(id);

// Cards of the hover pop-out moved from their usual spot for one project (by their place in the
// pop-out: 0 front left, 1 front right, 2 back left, 3 back right, 4 top), as parts of the width/height.
const NUDGES: Record<string, Record<number, { x?: number; y?: number }>> = {
  metiq: { 2: { x: 0.27, y: 0.26 } }, // the back-left phone was hidden behind the front one
};
export const nudgesFor = (id: string) => NUDGES[id];

export function clipFor(id: string, lang: Lang): Clip | undefined {
  const name = CLIPS[id];
  if (!name) return undefined;
  const pick = (n: string) => {
    try {
      return videoFor(n.replace(/\.mp4$/, `-${lang}.mp4`));
    } catch {
      return videoFor(n);
    }
  };
  const clip = pick(name);
  try {
    return { src: pick(name.replace(/\.mp4$/, '-hover.mp4')).src, poster: clip.poster };
  } catch {
    return clip;
  }
}
