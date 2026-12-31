// Cloudflare Web Analytics only counts pages, not clicks. To count a click, an invisible, empty page is loaded
// (public/wrapped-video-opened.html, public/intro-video-opened.html), which the analytics then lists like any other.
// Once per visit, so it's close to the number of people. Only in the published site, like the analytics itself.
export function countOnce(name: 'wrapped-video-opened' | 'intro-video-opened') {
  if (!import.meta.env.PROD) return;
  try {
    if (sessionStorage.getItem(`counted-${name}`)) return;
    sessionStorage.setItem(`counted-${name}`, 'yes');
  } catch {}
  const page = document.createElement('iframe');
  page.src = `/${name}`;
  page.hidden = true;
  page.tabIndex = -1;
  document.body.append(page);
}
