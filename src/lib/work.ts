// Shared helpers for projects: cover images and which projects have a case study page.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { langCodes, localPath, type Lang } from '../i18n';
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

// Short clip that plays over a project's picture on hover (homepage), taken from its case study.
// "phone" clips are phone screen recordings, shown in a phone shape; "ratio" is width / height.
// A version with "-it" at the end of the name is used on the Italian page when there is one.
const PREVIEWS: Record<string, { video: string; ratio: number; phone?: boolean }> = {
  homeserve: { video: 'homeserve/12-checkout-steps.mp4', ratio: 1240 / 800 },
  ostrom: { video: 'ostrom/10-neogrid-flow.mp4', ratio: 560 / 1214, phone: true },
  metiq: { video: 'metiq/18-mixing-sounds.mp4', ratio: 1080 / 2400, phone: true },
  metrom: { video: 'metrom/07-creating-a-campaign.mp4', ratio: 1440 / 1080 },
};

export type Preview = { src: string; poster?: string; ratio: number; phone: boolean };

export function previewFor(id: string, lang: Lang): Preview | undefined {
  const p = PREVIEWS[id];
  if (!p) return undefined;
  const local = p.video.replace(/\.mp4$/, `-${lang}.mp4`);
  let clip;
  try {
    clip = videoFor(local);
  } catch {
    clip = videoFor(p.video);
  }
  return { ...clip, ratio: p.ratio, phone: !!p.phone };
}
