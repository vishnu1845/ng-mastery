// THE FEW PAGES THAT ARE NOT PLAIN FILES. Cloudflare calls this only for the URLs in _routes.json
// (written by scripts/cloudflare.mjs); every other page is a file and never runs a function.
interface Context {
  request: Request;
  env: { ASSETS: { fetch(url: string): Promise<Response> }; SSR_ORIGIN?: string };
  next(): Promise<Response>;
}

/** The Node server (see render.yaml). It renders the pages of topic 40 that need a real server. */
const SSR_ORIGIN = 'https://ng-mastery.onrender.com';
const SERVER_RENDERED =
  /^\/ssr-hydration\/(rendering-modes\/ssr|browser-only-code\/window-in-constructor|hybrid-routes\/(products\/|maintenance))/;

export async function onRequest({ request, env, next }: Context): Promise<Response> {
  const url = new URL(request.url);
  const page = await next();
  if (page.status !== 404) return page;

  if (SERVER_RENDERED.test(url.pathname)) {
    return renderOnServer(`${env.SSR_ORIGIN ?? SSR_ORIGIN}${url.pathname}${url.search}`);
  }
  // A DEMO PAGE FOR ANOTHER ID (/users/7): send the empty app, the browser renders it
  const shell = await env.ASSETS.fetch(`${url.origin}/index.csr`);
  return new Response(shell.body, { headers: shell.headers });
}

async function renderOnServer(url: string): Promise<Response> {
  try {
    const page = await fetch(url, {
      headers: { 'X-Render-Page': 'yes' },
      signal: AbortSignal.timeout(75_000),
    });
    const html = await page.text();
    // Not our app: the host's own "starting up" page
    if (!html.includes('<app-root')) return wakingUp();
    const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8' });
    for (const name of ['cache-control', 'retry-after']) {
      const value = page.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(html, { status: page.status, headers });
  } catch {
    return wakingUp();
  }
}

/** The free server sleeps when nobody uses it. The page asks again by itself. */
const wakingUp = (): Response =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="10"><title>Waking the server up</title></head>
<body style="font:16px/1.6 system-ui;max-width:34rem;margin:20vh auto;padding:0 1.5rem">
<h1 style="font-size:1.4rem">The demo server is waking up</h1>
<p>This one page is rendered by a real server, and the free server sleeps when nobody uses it. It needs about a minute. This page tries again by itself.</p>
<p><a href="/ssr-hydration/rendering-modes">Back to the lesson</a></p></body></html>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': '10' } },
  );
