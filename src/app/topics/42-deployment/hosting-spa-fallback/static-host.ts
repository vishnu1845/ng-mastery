// SECTION A STATIC HOST, SIMULATED
// What a plain file server answers for a URL, with and without an SPA fallback rule.

export type HostRule = 'none' | 'everything' | 'pages-only';

export interface HostAnswer {
  status: number;
  file: string;
  note: string;
}

/** The files `ng build` wrote for a client-side app (no prerendering). */
export const FILES = ['index.html', 'main-2DKIA2PE.js', 'styles-4TMUFW7Q.css', 'favicon.ico'];

/** What a static host returns for `url` under each rule. */
export function answer(url: string, rule: HostRule): HostAnswer {
  const path = url.split(/[?#]/)[0].replace(/^\/+/, '') || 'index.html';
  if (FILES.includes(path)) return { status: 200, file: path, note: 'a real file' };
  const looksLikeFile = /\.[a-z0-9]+$/i.test(path);
  if (rule === 'everything') {
    return {
      status: 200,
      file: 'index.html',
      note: looksLikeFile
        ? 'HTML instead of the missing file: the browser fails with "Unexpected token \'<\'"'
        : 'the app starts and the router shows the page',
    };
  }
  if (rule === 'pages-only' && !looksLikeFile) {
    return {
      status: 200,
      file: 'index.html',
      note: 'the app starts and the router shows the page',
    };
  }
  return {
    status: 404,
    file: '-',
    note: looksLikeFile
      ? 'a real 404 for a missing file'
      : "the host's 404 page: the app never loads",
  };
}
