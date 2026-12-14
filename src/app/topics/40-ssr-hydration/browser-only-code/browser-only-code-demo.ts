import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { openFrame } from '../_shared/frame';
import { serverPage, textOf } from '../_shared/server-html';

const PROBE = '/ssr-hydration/browser-only-code/probe';
const CRASH = '/ssr-hydration/browser-only-code/window-in-constructor';
const FIELDS = ['platform', 'window', 'path', 'storage', 'width'] as const;

type Readings = Record<(typeof FIELDS)[number], string>;

/** The probe's fields as the server wrote them, before any JavaScript. */
async function fromServer(): Promise<Readings> {
  const page = await serverPage(PROBE);
  const read = (field: string) => textOf(page, `[data-testid=${field}]`);
  return Object.fromEntries(FIELDS.map((field) => [field, read(field)])) as Readings;
}

/** The probe's fields after the page has loaded and hydrated in a real (framed) browser page. */
async function fromBrowser(): Promise<Readings> {
  const frame = openFrame(PROBE);
  try {
    const box = await frame.waitFor((doc) => {
      const width = doc.querySelector('[data-testid=width]');
      return width && width.textContent !== 'not measured' && doc;
    });
    const read = (field: string) => box.querySelector(`[data-testid=${field}]`)?.textContent ?? '';
    return Object.fromEntries(FIELDS.map((field) => [field, read(field)])) as Readings;
  } finally {
    frame.close();
  }
}

const describe = (r: Readings) =>
  `platform ${r.platform} · typeof window ${r.window} · localStorage: ${r.storage} · width: ${r.width}`;

/** Browser-only code, measured: what the same component sees on the server and in the browser. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-browser-only-code-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './browser-only-code-demo.html',
})
export default class BrowserOnlyCodeDemo {
  protected readonly fields = FIELDS;
  protected readonly server = signal<Readings | null>(null);
  protected readonly browser = signal<Readings | null>(null);
  private readonly frameBox = viewChild<ElementRef<HTMLElement>>('frameBox');

  // LIVE: the same page twice, as the server sent it and as the browser shows it
  protected async compare(): Promise<void> {
    this.server.set(await fromServer());
    this.browser.set(await fromBrowser());
  }

  protected showBrokenPage(): void {
    const box = this.frameBox()?.nativeElement;
    if (box) openFrame(CRASH, box);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${PROBE}'): what the server rendered`,
      run: async () => describe(await fromServer()),
    },
    {
      code: 'The same page in an iframe, after hydration',
      run: async () => describe(await fromBrowser()),
    },
    {
      code: 'inject(DOCUMENT).location.pathname, on the server and in the browser',
      run: async () => {
        const [server, browser] = [await fromServer(), await fromBrowser()];
        return `server "${server.path}" · browser "${browser.path}"`;
      },
    },
    {
      code: `fetch('${CRASH}'): window.innerWidth in a constructor, rendered on the server`,
      run: async () => {
        const page = await serverPage(CRASH);
        return `status ${page.status} · the page text in the HTML: ${textOf(page, '[data-testid=width]')}`;
      },
    },
    {
      code: `<iframe src="${CRASH}">: the same page in the browser`,
      run: async () => {
        const frame = openFrame(CRASH);
        try {
          const text = await frame.waitFor(
            (doc) => doc.querySelector('[data-testid=width]')?.textContent,
          );
          return `"${text.replace(/\d+/, 'N')}": the browser renders the part the server skipped`;
        } finally {
          frame.close();
        }
      },
    },
  ];
}
