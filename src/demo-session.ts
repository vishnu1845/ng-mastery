/**
 * THE DEMO API behind the security and error handling lessons: a real httpOnly session cookie, a
 * real XSRF check, a key that stays on the server, and a place to send error reports. Demo data
 * only, and every cookie expires after 10 minutes.
 *
 * It takes a web Request and answers with a web Response, so the same code runs on the Node server
 * (src/server.ts) and on Cloudflare (functions/demo-session/[[path]].ts).
 */
const COOKIE = 'Path=/; SameSite=Strict; Max-Age=600';
const DEMO_COOKIES = ['demo_session', 'demo_theme', 'XSRF-TOKEN'];

export interface ErrorReport {
  session: string;
  [field: string]: unknown;
}

/** Where the error reports are kept. Each host brings its own. */
export interface ReportStore {
  add(reports: ErrorReport[]): void | Promise<void>;
  of(session: string): ErrorReport[] | Promise<ErrorReport[]>;
}

export interface DemoSessionOptions {
  reports: ReportStore;
  /** The key the forecast lesson keeps out of the browser. */
  forecastKey?: string;
}

export async function demoSession(
  request: Request,
  { reports, forecastKey = 'server-only-forecast-key' }: DemoSessionOptions,
): Promise<Response> {
  const url = new URL(request.url);
  const cookies = demoCookies(request);

  switch (`${request.method} ${url.pathname.replace('/demo-session/', '')}`) {
    // LOGIN: scripts in the page can read demo_theme, never demo_session
    case 'GET login':
      return json({ user: 'Sasuke' }, [
        `demo_session=sasuke-${Date.now().toString(36)}; HttpOnly; ${COOKIE}`,
        `demo_theme=dark; ${COOKIE}`,
      ]);
    case 'GET me':
      return json({ cookies: Object.keys(cookies).sort() });
    case 'GET clear':
      return json(
        { cleared: DEMO_COOKIES },
        DEMO_COOKIES.map((name) => `${name}=; Path=/; Max-Age=0`),
      );

    // XSRF: the header must repeat the cookie
    case 'GET xsrf':
      return json({ issued: true }, [`XSRF-TOKEN=xsrf-${Date.now().toString(36)}; ${COOKIE}`]);
    case 'POST transfer': {
      const cookie = cookies['XSRF-TOKEN'];
      const header = request.headers.get('x-xsrf-token');
      if (cookie && header === cookie) return json({ done: 'Sent 500 coins to Zoro' });
      return json({ error: header ? 'XSRF token does not match' : 'XSRF token missing' }, [], 403);
    }

    // SECRETS: the key is used here, on the server; the browser only gets the answer
    case 'GET forecast':
      return json({ city: 'Konoha', forecast: 'Sunny, 24 °C', keyLength: forecastKey.length });

    // ERROR REPORTS: every visitor only reads the reports of their own session id
    case 'POST errors': {
      if (url.searchParams.has('down')) {
        return json({ error: 'The report server is down' }, [], 503);
      }
      const batch = await reportsIn(request);
      if (!batch) return json({ error: 'Too large' }, [], 413);
      await reports.add(batch.filter((report) => typeof report?.session === 'string'));
      return json({ stored: batch.length });
    }
    case 'GET errors':
      return json(await reports.of(url.searchParams.get('session') ?? ''));
  }
  return json({ error: 'Not found' }, [], 404);
}

function json(body: unknown, setCookies: string[] = [], status = 200): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  for (const cookie of setCookies) headers.append('Set-Cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/** The demo's own cookies; nothing else a browser sends is ever read. */
function demoCookies(request: Request): Record<string, string> {
  const pairs = (request.headers.get('cookie') ?? '')
    .split(';')
    .map((part) => part.trim().split('='));
  return Object.fromEntries(pairs.filter(([name]) => DEMO_COOKIES.includes(name)));
}

/** The reports in the body, or null when it is larger than 16 kB. Bad JSON counts as no reports. */
async function reportsIn(request: Request): Promise<ErrorReport[] | null> {
  const text = await request.text();
  if (text.length > 16_384) return null;
  try {
    const body: unknown = JSON.parse(text);
    return Array.isArray(body) ? (body as ErrorReport[]) : [];
  } catch {
    return [];
  }
}
