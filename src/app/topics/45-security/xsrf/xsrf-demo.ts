import {
  HttpClient,
  HttpErrorResponse,
  HttpFeature,
  HttpFeatureKind,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
  withNoXsrfProtection,
  withXsrfConfiguration,
} from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { firstValueFrom, Observable, of } from 'rxjs';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { server } from '../_shared/attack';
import { BankApi } from './bank-api';

const setCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; Path=/; SameSite=Strict`;
};
const dropCookie = (name: string) => {
  document.cookie = `${name}=; Path=/; Max-Age=0`;
};
/** The demo's cookies this page can see (the server's httpOnly ones never show up here). */
const visibleCookies = () =>
  document.cookie
    .split(';')
    .map((part) => part.trim().split('=')[0])
    .filter((name) => ['XSRF-TOKEN', 'CSRF', 'demo_theme'].includes(name));

/**
 * Sends one request through the HttpClient of a fresh app with these features. A last interceptor keeps the
 * request and answers it, so nothing leaves the page. Returns the headers Angular added.
 */
async function sent(
  features: HttpFeature<HttpFeatureKind>[],
  send: (http: HttpClient) => Observable<unknown>,
): Promise<string> {
  let headers = '';
  const app = await createApplication({
    providers: [
      provideHttpClient(
        ...features,
        withInterceptors([
          (req) => {
            const names = req.headers.keys().filter((name) => /xsrf|csrf/i.test(name));
            headers = names.map((name) => `${name}: ${req.headers.get(name)}`).join(', ') || 'none';
            return of(new HttpResponse({ status: 200, body: {} }));
          },
        ]),
      ),
    ],
  });
  try {
    await firstValueFrom(send(app.injector.get(HttpClient)));
    return headers;
  } finally {
    app.destroy();
  }
}

/** XSRF: the server sets a cookie, HttpClient copies it into a header, the server compares them. */
@Component({
  imports: [CaseList],
  selector: 'app-xsrf-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
    '../_shared/security-lesson.scss',
  ],
  templateUrl: './xsrf-demo.html',
})
export default class XsrfDemo {
  private readonly bank = inject(BankApi);
  protected readonly log = signal<string[]>([]);
  protected readonly cookies = signal<string[]>([]);

  constructor() {
    // document.cookie exists only in the browser, not while the server prerenders
    afterNextRender(() => this.cookies.set(visibleCookies()));
  }

  private note(line: string): void {
    this.log.update((lines) => [...lines, line]);
    this.cookies.set(visibleCookies());
  }

  /** Runs a request and turns the answer (or the HTTP error) into one line. */
  private async answer(request: Observable<unknown>): Promise<string> {
    try {
      return `200 ${JSON.stringify(await firstValueFrom(request))}`;
    } catch (error) {
      const failed = error as HttpErrorResponse;
      return `${failed.status} ${JSON.stringify(failed.error)}`;
    }
  }

  protected async getToken(): Promise<void> {
    this.note(`GET /demo-session/xsrf → ${await this.answer(this.bank.getToken())}`);
  }

  protected async transfer(): Promise<void> {
    this.note(`HttpClient POST /transfer → ${await this.answer(this.bank.transfer())}`);
  }

  protected async forged(): Promise<void> {
    const { status, body } = await server('transfer', { method: 'POST' });
    this.note(`fetch() POST /transfer, no header → ${status} ${JSON.stringify(body)}`);
  }

  protected async clear(): Promise<void> {
    await server('clear');
    this.note('cookies cleared');
  }

  /** Runs `body` with an XSRF-TOKEN cookie set, and removes it after. */
  private async withCookie(name: string, value: string, body: () => Promise<string>) {
    setCookie(name, value);
    try {
      return await body();
    } finally {
      dropCookie(name);
    }
  }

  protected readonly cases: Case[] = [
    {
      code: "cookie XSRF-TOKEN=naruto-123 · http.get('/api/orders')",
      run: () =>
        this.withCookie('XSRF-TOKEN', 'naruto-123', () =>
          sent([], (http) => http.get('/api/orders')),
        ),
    },
    {
      code: "cookie XSRF-TOKEN=naruto-123 · http.post('/api/orders', order)",
      run: () =>
        this.withCookie('XSRF-TOKEN', 'naruto-123', () =>
          sent([], (http) => http.post('/api/orders', { item: 'Ramen' })),
        ),
    },
    {
      code: "cookie XSRF-TOKEN=naruto-123 · http.post('https://api.other.test/orders', order)",
      run: () =>
        this.withCookie('XSRF-TOKEN', 'naruto-123', () =>
          sent([], (http) => http.post('https://api.other.test/orders', {})),
        ),
    },
    {
      code: "withXsrfConfiguration({ cookieName: 'CSRF', headerName: 'X-CSRF' }) · cookie CSRF=goku-9",
      run: () =>
        this.withCookie('CSRF', 'goku-9', () =>
          sent([withXsrfConfiguration({ cookieName: 'CSRF', headerName: 'X-CSRF' })], (http) =>
            http.post('/api/orders', {}),
          ),
        ),
    },
    {
      code: 'withNoXsrfProtection() · cookie XSRF-TOKEN=naruto-123 · a POST',
      run: () =>
        this.withCookie('XSRF-TOKEN', 'naruto-123', () =>
          sent([withNoXsrfProtection()], (http) => http.post('/api/orders', {})),
        ),
    },
    {
      code: 'No XSRF-TOKEN cookie at all · a POST',
      run: async () => {
        dropCookie('XSRF-TOKEN');
        return sent([], (http) => http.post('/api/orders', {}));
      },
    },
    {
      code: 'The real server: POST /transfer, then get the cookie, then POST again',
      run: async () => {
        await server('clear');
        const before = await this.answer(this.bank.transfer());
        await firstValueFrom(this.bank.getToken());
        const after = await this.answer(this.bank.transfer());
        await server('clear');
        return `without the cookie: ${before} · with it: ${after}`;
      },
    },
    {
      code: 'A forged request: the cookie is sent, but nobody can set the header',
      run: async () => {
        await firstValueFrom(this.bank.getToken());
        const { status, body } = await server('transfer', { method: 'POST' });
        await server('clear');
        return `${status} ${JSON.stringify(body)}`;
      },
    },
  ];
}
