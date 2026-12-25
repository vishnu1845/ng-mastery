/** One request the reader's app sent, as the checks and the API see it. */
export interface SentRequest {
  method: string;
  /** Without the query: "/api/users/3". */
  path: string;
  query: URLSearchParams;
  headers: Headers;
  body: unknown;
  /** True once the app cancelled it, for example with switchMap. */
  aborted: boolean;
}

/** An answer with a status or a delay of its own. Anything else is sent as 200 JSON. */
export class Reply {
  constructor(
    readonly status: number,
    readonly body: unknown = null,
    readonly delay = 150,
  ) {}
}

/** Answers a request. Return undefined for an unknown address: the app gets a 404. */
export type ApiHandler = (request: SentRequest) => unknown;

/** A fetch() that answers /api requests inside the frame, slowly like a real server. */
export function fakeFetch(
  frame: Window & typeof globalThis,
  handler: ApiHandler | undefined,
  onRequest: (request: SentRequest) => void,
): typeof fetch {
  return async (input, init) => {
    const request = new frame.Request(input, init);
    const url = new URL(request.url, 'http://localhost');
    const text = await request.text();
    const sent: SentRequest = {
      method: request.method,
      path: url.pathname,
      query: url.searchParams,
      headers: request.headers,
      body: parse(text),
      aborted: false,
    };
    onRequest(sent);

    const answer = handler?.(sent);
    const reply =
      answer instanceof Reply
        ? answer
        : answer === undefined
          ? new Reply(404, { error: `No such address: ${sent.path}` })
          : new Reply(200, answer);
    await delay(reply.delay, init?.signal ?? undefined, sent, frame);
    return new frame.Response(reply.status === 204 ? null : JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'content-type': 'application/json' },
    });
  };
}

function parse(text: string): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

function delay(
  ms: number,
  signal: AbortSignal | undefined,
  sent: SentRequest,
  frame: Window & typeof globalThis,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    const stop = () => {
      sent.aborted = true;
      clearTimeout(timer);
      reject(new frame.DOMException('The request was cancelled', 'AbortError'));
    };
    if (signal?.aborted) stop();
    signal?.addEventListener('abort', stop, { once: true });
  });
}
