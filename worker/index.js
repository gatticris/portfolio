// Tiny helper in front of the static site, only for videos (see wrangler.jsonc).
// Safari and iPhones ask for videos in pieces ("Range" requests) and refuse to
// play them if the server sends the whole file instead. Cloudflare's static file
// hosting doesn't answer those requests, so this code cuts out the piece asked for.
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const range = request.headers.get('Range');
    const match = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match || response.status !== 200 || request.method !== 'GET') {
      return withHeaders(response, request);
    }

    const body = await response.arrayBuffer();
    const size = body.byteLength;
    let start;
    let end;
    if (match[1] === '') {
      // "bytes=-500": the last 500 bytes
      start = Math.max(size - Number(match[2]), 0);
      end = size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
    }
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }

    const headers = new Headers(response.headers);
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return withHeaders(new Response(body.slice(start, end + 1), { status: 206, headers }), request);
  },
};

function withHeaders(response, request) {
  const res = new Response(response.body, response);
  res.headers.set('Accept-Ranges', 'bytes');
  // Same rule as public/_headers: keep the temporary preview address out of search engines.
  if (new URL(request.url).hostname.endsWith('.workers.dev')) {
    res.headers.set('X-Robots-Tag', 'noindex');
  }
  return res;
}
