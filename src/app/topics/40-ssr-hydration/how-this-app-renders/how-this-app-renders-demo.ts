import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import {
  buildName,
  hasElement,
  kb,
  serverContext,
  serverPage,
  textOf,
} from '../_shared/server-html';

/** How this site answers one URL. */
interface Answer {
  url: string;
  status: number;
  mode: string;
  heading: string;
  size: number;
}

/** "SSG (prerendered)", "SSR", or "CSR" from the HTML alone. */
function modeOf(page: Awaited<ReturnType<typeof serverPage>>): string {
  const context = serverContext(page);
  if (context === 'ssg') return 'SSG (prerendered)';
  if (context === 'ssr') return 'SSR';
  return page.doc.body.hasAttribute('ngcm') ? 'CSR (<body ngcm>)' : 'not an Angular page';
}

/** This site as a case study: how each kind of URL is served. */
@Component({
  imports: [CaseList, FormsModule],
  selector: 'app-how-this-app-renders-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './how-this-app-renders-demo.html',
})
export default class HowThisAppRendersDemo {
  protected readonly presets = [
    '/ssr-hydration/how-this-app-renders',
    '/glossary/signal',
    '/errors/ng0100',
    '/guards-resolvers/can-activate/account',
    '/no-such-page',
  ];
  protected url = this.presets[0];
  protected readonly answer = signal<Answer | null>(null);

  // LIVE: ask the server for any URL of this site
  protected async check(url = this.url): Promise<void> {
    this.url = url;
    const page = await serverPage(url);
    this.answer.set({
      url,
      status: page.status,
      mode: modeOf(page),
      heading: textOf(page, '#lesson-title, h1'),
      size: kb(page),
    });
  }

  protected readonly cases: Case[] = [
    {
      code: 'fetch(location.pathname): this lesson',
      run: async () => {
        const page = await serverPage(location.pathname);
        return `${modeOf(page)} · the lesson title in the HTML: "${textOf(page, '#lesson-title')}"`;
      },
    },
    {
      code: "fetch('/glossary/signal'): one of the pages from getPrerenderParams()",
      run: async () => {
        const page = await serverPage('/glossary/signal');
        return `${buildName()} build: ${modeOf(page)} · <h1> "${textOf(page, 'h1')}"`;
      },
    },
    {
      code: "fetch('/guards-resolvers/can-activate/account'): a RenderMode.Client page",
      run: async () => {
        const page = await serverPage('/guards-resolvers/can-activate/account');
        return `${modeOf(page)} · page content in the HTML: ${hasElement(page, 'h1')}`;
      },
    },
    {
      code: "fetch('/no-such-page'): a URL no route matches",
      run: async () => {
        const page = await serverPage('/no-such-page');
        return `${buildName()} build: status ${page.status} · <h1> "${textOf(page, 'h1')}"`;
      },
    },
    {
      code: 'This page: what the server added for hydration',
      run: async () => {
        const page = await serverPage(location.pathname);
        const state = page.doc.querySelector('script#ng-state');
        const data = JSON.parse(state?.textContent ?? '{}') as { __nghData__?: unknown[] };
        return `elements with an ngh attribute: ${page.doc.querySelectorAll('[ngh]').length > 0} · <script id="ng-state">: ${state !== null} · its __nghData__ entries: ${(data.__nghData__?.length ?? 0) > 0}`;
      },
    },
    {
      code: "fetch('/favicon.svg'): a static file, and its Cache-Control header",
      run: async () => {
        const response = await fetch('/favicon.svg', { cache: 'no-store' });
        return `${buildName()} build: ${response.status} · Cache-Control "${response.headers.get('cache-control') ?? '(none)'}"`;
      },
    },
    {
      code: 'ngDevMode.hydratedComponents: the hydration count of this page load',
      run: () => {
        const stats = (globalThis as { ngDevMode?: { hydratedComponents?: number } }).ngDevMode;
        return stats
          ? `development build: more than 10 components hydrated: ${(stats.hydratedComponents ?? 0) > 10}`
          : 'production build: ngDevMode is off, no hydration stats';
      },
    },
  ];
}
