// Case studies: one YAML file per project and language,
// src/content/work/en/<id>.yaml and src/content/work/it/<id>.yaml.
// <id> is the project's "id" in src/i18n/<lang>.json (yeelds, homeserve, ...).
// The top part fills the page header: title, subtitle and the quote (with photo and name) above the cover, and the fixed left bar (logo, tags, about);
// "blocks" is the story on the right, one block after another, top to bottom.
// Exception: "chips" as the very first block are shown under the subtitle, above the cover.
//
// Text in blocks: a new line starts a new paragraph, "- " at the start of a line makes a
// bullet point (in "text" blocks), ==text== is highlighted in blue,
// [text](https://...) is a link. Images, logos, videos and their still frames all live in
// case-studies/<id>/; a video is written as <id>/<name>.mp4.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*/*.yaml', base: './src/content/work' }),
  schema: ({ image }) => {
    const link = z.object({ label: z.string(), url: z.string().url() });
    // One picture or one video. Videos play silently on a loop, like on the Framer site.
    const media = z.object({
      src: image().optional(),
      video: z.string().optional(),
      alt: z.string().default(''),
      /** Videos only: true shows the player's buttons (pause, full screen...). */
      controls: z.boolean().default(false),
      /** Videos only: true for a video with sound. It starts when in view, with sound if the browser allows it; a button turns the sound on or off. */
      sound: z.boolean().default(false),
      /** Videos in a grid only: true draws a phone around the video. */
      phone: z.boolean().default(false),
    });
    const block = z.discriminatedUnion('type', [
      // Small [LABEL], big title, paragraphs. "button" sits next to the title.
      z.object({
        type: z.literal('text'),
        label: z.string().optional(),
        title: z.string().optional(),
        button: link.optional(),
        text: z.string().optional(),
        small: z.boolean().default(false),
      }),
      // A row of rounded tags. tone "blue" = highlighted figures.
      z.object({
        type: z.literal('chips'),
        tone: z.enum(['grey', 'blue']).default('grey'),
        items: z.array(z.object({ text: z.string(), url: z.string().url().optional() })),
      }),
      // A full-width picture or video. "caption" follows the mouse; with "url" it is a link.
      z.object({
        type: z.literal('media'),
        ...media.shape,
        /** true: a thin light grey line around the picture. */
        outline: z.boolean().default(false),
        caption: z.string().optional(),
        url: z.string().url().optional(),
      }),
      // Pictures side by side. "width" limits the row (in px), like the narrower rows on Framer.
      z.object({
        type: z.literal('grid'),
        cols: z.number().int().min(1).max(4),
        width: z.number().optional(),
        items: z.array(media),
      }),
      // A strip of pictures that slowly slides sideways.
      z.object({
        type: z.literal('ticker'),
        /** true: a thin light grey line around each picture. */
        outline: z.boolean().default(false),
        height: z.number().default(420),
        caption: z.string().optional(),
        items: z.array(media),
      }),
      // A big picture inside a box that can be scrolled.
      z.object({ type: z.literal('scrollbox'), src: image(), alt: z.string(), caption: z.string().optional() }),
      // Grey cards with a picture and/or a small label, title and text.
      z.object({
        type: z.literal('cards'),
        cols: z.number().int().min(1).max(3).default(3),
        items: z.array(
          z.object({
            image: image().optional(),
            imageAlt: z.string().default(''),
            imagePosition: z.enum(['top', 'bottom']).default('top'),
            imageHeight: z.number().optional(),
            /** true: a tall picture keeps its full width and scrolls up and down inside its box. */
            imageScroll: z.boolean().default(false),
            /** false: the picture does not open bigger on click. */
            zoom: z.boolean().default(true),
            label: z.string().optional(),
            title: z.string().optional(),
            text: z.string().optional(),
          }),
        ),
      }),
      // Boards of sticky notes (Yeelds research): each note is slightly tilted and
      // straightens and grows a little under the mouse. Blue notes sit side by side,
      // yellow notes are stacked full width.
      z.object({
        type: z.literal('boards'),
        items: z.array(
          z.object({
            title: z.string(),
            tone: z.enum(['blue', 'yellow']).default('blue'),
            notes: z.array(
              z.object({
                tilt: z.number().default(0), // degrees
                number: z.number().int().optional(),
                heading: z.string().optional(),
                text: z.string().optional(),
                // A list inside a list is written as a list of texts.
                bullets: z.array(z.union([z.string(), z.array(z.string())])).default([]),
                after: z.string().optional(),
                author: z.string().optional(),
              }),
            ),
          }),
        ),
      }),
      // Columns of title + line + text, optionally with a big number on top.
      z.object({
        type: z.literal('columns'),
        items: z.array(z.object({ big: z.string().optional(), title: z.string(), text: z.string() })),
      }),
      // Opening rows on the left, a phone on the right that plays the open row's video.
      z.object({
        type: z.literal('accordion'),
        frame: image(),
        items: z.array(z.object({ title: z.string(), text: z.string(), video: z.string() })),
      }),
      // Boxes with a logo and a name, each a link to a donation page.
      z.object({
        type: z.literal('donate'),
        items: z.array(z.object({ label: z.string(), url: z.string().url(), icon: image() })),
      }),
      // A live web app visitors can try inside the page. It loads only after a click on the picture.
      // The app's website must allow gattic.work to show it.
      z.object({
        type: z.literal('prototype'),
        url: z.string().url(),
        title: z.string(),
        still: image(),
        alt: z.string(),
        /** The laptop screen width the app is drawn at before it is shrunk to fit the story. */
        width: z.number().default(1280),
      }),
      // A picture with a phone in the middle playing a video.
      z.object({
        type: z.literal('phone'),
        src: image(),
        alt: z.string(),
        frame: image(),
        video: z.string(),
        caption: z.string().optional(),
        url: z.string().url().optional(),
      }),
    ]);

    return z.object({
      // true while the page is not ready: it shows a "draft" notice,
      // and it is left out of the real (published) site until this is set to false.
      draft: z.boolean().default(false),
      quote: z.string().optional(),
      logo: image().optional(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      // Small note under the subtitle, e.g. "Agency work at Bonanza Studios".
      credit: link.optional(),
      tags: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      link: link.optional(),
      // A second, white button next to it, e.g. "Support Metiq".
      secondLink: link.optional(),
      // A short highlighted notice, e.g. that the product is no longer live.
      notice: z.string().optional(),
      about: z.string().optional(),
      // Key results in the left bar, under About: a big number and a few words each,
      // plus an optional small line under them (e.g. "In the first 3 months after launch.").
      results: z
        .object({
          items: z.array(z.object({ big: z.string(), text: z.string() })),
          note: z.string().optional(),
        })
        .optional(),
      // Big image at the top of the story. Without it, the homepage cover is used.
      cover: image().optional(),
      coverAlt: z.string().optional(),
      coverCaption: z.string().optional(),
      coverUrl: z.string().url().optional(),
      blocks: z.array(block).default([]),
    });
  },
});

export const collections = { work };
