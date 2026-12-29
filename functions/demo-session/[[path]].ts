import { demoSession, ErrorReport, ReportStore } from '../../src/demo-session';

// THE DEMO API ON CLOUDFLARE: the same code as on the Node server.
interface Context {
  request: Request;
  env: { FORECAST_KEY?: string };
}

export const onRequest = ({ request, env }: Context): Promise<Response> =>
  demoSession(request, {
    reports: cachedReports(new URL(request.url).origin),
    forecastKey: env.FORECAST_KEY,
  });

/**
 * A function has no memory between two requests, so the reports wait in Cloudflare's cache: one
 * entry per session, for 10 minutes, the last 20 reports.
 */
function cachedReports(origin: string): ReportStore {
  const cache = (caches as CacheStorage & { default: Cache }).default;
  const keyOf = (session: string) =>
    `${origin}/demo-session/reports/${encodeURIComponent(session)}`;

  const of = async (session: string): Promise<ErrorReport[]> =>
    ((await cache.match(keyOf(session)))?.json() as Promise<ErrorReport[]> | undefined) ?? [];

  return {
    of,
    async add(reports) {
      for (const session of new Set(reports.map((report) => report.session))) {
        const all = [
          ...(await of(session)),
          ...reports.filter((report) => report.session === session),
        ];
        await cache.put(
          keyOf(session),
          new Response(JSON.stringify(all.slice(-20)), {
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=600' },
          }),
        );
      }
    },
  };
}
