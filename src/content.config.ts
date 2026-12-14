// Case studies: one Markdown file per project and language,
// src/content/work/en/<id>.md and src/content/work/it/<id>.md.
// <id> is the project's "id" in src/i18n/<lang>.json (yeelds, homeserve, ...):
// client, field, title and summary come from there, so they match the homepage card.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      // true while the text is still placeholder: the page then shows a "draft" notice,
      // and it is left out of the real (published) site until this is set to false.
      draft: z.boolean().default(false),
      // Short facts under the title, e.g. Role / Timeline / Team / Platform.
      facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      // Big image at the top. Leave out to use the homepage cover of this language.
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

export const collections = { work };
