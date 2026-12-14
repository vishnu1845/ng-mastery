import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { buildName, serverContext, ServerPage, serverPage, textOf } from '../_shared/server-html';

const BASE = '/ssr-hydration/hybrid-routes';

/** "SSG", "SSR" or "CSR", from the HTML alone. */
function modeOf(page: ServerPage): string {
  const context = serverContext(page);
  if (context !== '(none)') return context.toUpperCase();
  return page.doc.body.hasAttribute('ngcm') ? 'CSR' : '(no Angular page)';
}

/** One request: status, mode and the page text. */
async function ask(path: string): Promise<string> {
  const page = await serverPage(`${BASE}/${path}`);
  return `${page.status} · ${modeOf(page)} · "${textOf(page, '.page-box')}"`;
}

/** Hybrid rendering, measured: one app, a render mode and a status per route. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-hybrid-routes-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './hybrid-routes-demo.html',
})
export default class HybridRoutesDemo {
  protected readonly urls = [
    'products/1',
    'products/4',
    'products/99',
    'deals/1',
    'deals/2',
    'maintenance',
  ];
  protected readonly answers = signal<Record<string, string>>({});

  // LIVE: ask the server for each URL
  protected async askAll(): Promise<void> {
    this.answers.set({});
    for (const url of this.urls) {
      const answer = await ask(url);
      this.answers.update((answers) => ({ ...answers, [url]: answer }));
    }
  }

  protected readonly cases: Case[] = [
    {
      code: "products/1: in getPrerenderParams() → [{ id: '1' }, { id: '2' }, { id: '3' }]",
      run: async () => `${buildName()} build: ${await ask('products/1')}`,
    },
    {
      code: 'products/4: not prerendered, fallback: PrerenderFallback.Server (the default)',
      run: () => ask('products/4'),
    },
    {
      code: 'products/99: no such product, the component sets inject(RESPONSE_INIT).status = 404',
      run: () => ask('products/99'),
    },
    {
      code: "deals/2: not prerendered, fallback: PrerenderFallback.Client (only '1' is)",
      run: async () =>
        `${buildName()} build: deals/1: ${await ask('deals/1')} · deals/2: ${await ask('deals/2')}`,
    },
    {
      code: "maintenance: { renderMode: RenderMode.Server, status: 503, headers: { 'Retry-After': '120' } }",
      run: async () => {
        const page = await serverPage(`${BASE}/maintenance`);
        return `${page.status} · Retry-After "${page.headers.get('retry-after') ?? '(none)'}" · ${modeOf(page)}`;
      },
    },
  ];
}
