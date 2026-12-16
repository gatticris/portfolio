// Loads the text for a language. Every language file has the same keys.
import en from './en.json';
import it from './it.json';

export const languages = { en, it } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';
export const langCodes = Object.keys(languages) as Lang[];

export function useText(lang: Lang = defaultLang) {
  return languages[lang];
}

/** '/it/work/metrom' -> '/work/metrom': the page's address without the language part. */
export function pagePath(pathname: string): string {
  // While the site is being built a page's own address ends in .html; visitors never see that part.
  const parts = pathname.replace(/\.html$/, '').split('/');
  if (langCodes.includes(parts[1] as Lang) && parts[1] !== defaultLang) parts.splice(1, 1);
  return parts.join('/') || '/';
}

/** The address of a page in a given language: English has no prefix, Italian starts with /it. */
export function localPath(path: string, lang: Lang): string {
  const clean = pagePath(path);
  if (lang === defaultLang) return clean;
  return clean === '/' ? `/${lang}/` : `/${lang}${clean}`;
}

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Turns plain text from the language file into HTML:
 *  ==text==          -> highlighted (blue) text
 *  [text](https://…) -> link, opened in a new tab
 *  new line          -> line break
 */
export function rich(text: string): string {
  return escape(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/==([\s\S]+?)==/g, '<mark>$1</mark>')
    .replace(/\n/g, '<br />');
}

/** Same as rich(), but each line of the text becomes its own paragraph. */
export function richParagraphs(text: string): string[] {
  // A highlight may continue onto the next line: close and reopen it there.
  let open = false;
  return text.split('\n').map((line) => {
    let out = (open ? '==' : '') + line;
    const marks = (line.match(/==/g) ?? []).length;
    if (marks % 2 === 1) open = !open;
    if (open) out += '==';
    return rich(out);
  });
}

/** Like richParagraphs(), but lines starting with "- " are gathered into bullet lists. */
export function richBlocks(text: string): ({ p: string } | { list: string[] })[] {
  const out: ({ p: string } | { list: string[] })[] = [];
  for (const html of richParagraphs(text)) {
    const last = out[out.length - 1];
    if (!html.startsWith('- ')) out.push({ p: html });
    else if (last && 'list' in last) last.list.push(html.slice(2));
    else out.push({ list: [html.slice(2)] });
  }
  return out;
}

/** For titles: keeps one- and two-letter words ("e", "la", "to") on the same line as the word after them. */
export function keepShortWords(text: string): string {
  return text.replace(/(?<=^|\s)(\p{L}{1,2}) +/gu, '$1\u00a0');
}

/** Same as rich(), with every word wrapped in its own span (keeps line breaks identical to the Framer site). */
export function richWords(text: string): string {
  return rich(text).replace(/(^|>|\s)([^<>\s]+)(?=\s|<|$)/g, '$1<span class="word">$2</span>');
}
