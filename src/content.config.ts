// Case studies: one Markdown file per project and language,
// src/content/work/en/<id>.md and src/content/work/it/<id>.md.
// <id> is the project's "id" in src/i18n/<lang>.json (yeelds, homeserve, ...).
// The left bar of the page (logo, title, tags, about) comes from the top part of the file;
// the story on the right is the rest of the file.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      // true while the page is not ready: it shows a "draft" notice,
      // and it is left out of the real (published) site until this is set to false.
      draft: z.boolean().default(false),
      // Project logo above the title. Without it, the client name is shown as text.
      logo: image().optional(),
      // Big title and the line under it. Without them, the homepage card's title and summary are used.
      title: z.string().optional(),
      subtitle: z.string().optional(),
      // Small tags under the title, e.g. My role / Industry / Duration.
      tags: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      // Optional black button after the tags, e.g. "Check MVP".
      link: z.object({ label: z.string(), url: z.string().url() }).optional(),
      // Short "About <client>" text at the bottom of the left bar. A new line starts a new line.
      about: z.string().optional(),
      // Big image at the top. Leave out to use the homepage cover of this language.
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

export const collections = { work };
