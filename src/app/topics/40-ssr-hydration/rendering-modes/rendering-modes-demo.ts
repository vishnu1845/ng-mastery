import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { openFrame } from '../_shared/frame';
import {
  buildName,
  hasElement,
  kb,
  serverContext,
  serverPage,
  textOf,
} from '../_shared/server-html';

const BASE = '/ssr-hydration/rendering-modes';

type Mode = 'ssg' | 'ssr' | 'csr';

/** What "View source" shows for one mode. */
interface SourceView {
  mode: Mode;
  status: number;
  context: string;
  content: string;
  size: number;
}

/** Two requests for the same page: is the rendered time the same? */
async function twice(mode: Mode): Promise<string> {
  const first = await serverPage(`${BASE}/${mode}`);
  const second = await serverPage(`${BASE}/${mode}`);
  const time = '[data-testid=time]';
  return `${buildName()} build: ng-server-context "${serverContext(first)}" · in the HTML: "${textOf(first, '[data-testid=where]')}" · same time in both responses: ${textOf(first, time) === textOf(second, time)}`;
}

/** Rendering modes, measured: the HTML each mode sends before any JavaScript runs. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-rendering-modes-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './rendering-modes-demo.html',
})
export default class RenderingModesDemo {
  protected readonly modes: Mode[] = ['ssg', 'ssr', 'csr'];
  protected readonly view = signal<SourceView | null>(null);

  // LIVE: what the server sends for each mode
  protected async viewSource(mode: Mode): Promise<void> {
    const page = await serverPage(`${BASE}/${mode}`);
    this.view.set({
      mode,
      status: page.status,
      context: serverContext(page),
      content: hasElement(page, '[data-testid=where]')
        ? `Rendered on the ${textOf(page, '[data-testid=where]')} at ${textOf(page, '[data-testid=time]')}`
        : 'nothing: <app-root> is empty until the JavaScript runs',
      size: kb(page),
    });
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${BASE}/ssg') twice: a prerendered (SSG) page`,
      run: () => twice('ssg'),
    },
    {
      code: `fetch('${BASE}/ssr') twice: a server-rendered (SSR) page`,
      run: () => twice('ssr'),
    },
    {
      code: `fetch('${BASE}/csr'): a client-rendered (CSR) page`,
      run: async () => {
        const page = await serverPage(`${BASE}/csr`);
        const root = page.doc.querySelector('app-root');
        return `${buildName()} build: ng-server-context "${serverContext(page)}" · the content in the HTML: ${hasElement(page, '[data-testid=where]')} · <app-root> children: ${root?.children.length ?? 'no <app-root>'}`;
      },
    },
    {
      code: `<iframe src="${BASE}/csr">: after the JavaScript runs`,
      run: async () => {
        const frame = openFrame(`${BASE}/csr`);
        try {
          const where = await frame.waitFor((doc) => doc.querySelector('[data-testid=where]'));
          return `the page appears, rendered on the "${where.textContent}"`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: `<iframe src="${BASE}/ssg">: after hydration`,
      run: async () => {
        const frame = openFrame(`${BASE}/ssg`);
        try {
          const where = await frame.waitFor((doc) => {
            const found = doc.querySelector('[data-testid=where]');
            return found?.textContent === 'browser' && found;
          });
          return `the same element now says "${where.textContent}": the browser took the page over`;
        } finally {
          frame.close();
        }
      },
    },
  ];
}
