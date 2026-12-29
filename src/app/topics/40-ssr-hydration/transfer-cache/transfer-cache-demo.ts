import { Component, ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Frame, openFrame } from '../_shared/frame';
import { serverPage, textOf } from '../_shared/server-html';

const LESSON = '/ssr-hydration/transfer-cache';
const PRODUCTS = `${LESSON}/products`;
const LUCKY = `${LESSON}/lucky`;

type FrameWindow = Window & { backendCalls?: number };
const calls = (frame: Frame) =>
  (frame.frame.contentWindow as FrameWindow | null)?.backendCalls ?? 0;

/** Opens the products page in a frame and waits until the browser app is stable. */
async function loadProducts(): Promise<Frame> {
  const frame = openFrame(PRODUCTS);
  await frame.waitFor((doc) => doc.querySelector('[data-testid=stable]')?.textContent === 'yes');
  return frame;
}

/** The ng-state script of a server page, parsed. */
function stateOf(page: Awaited<ReturnType<typeof serverPage>>): Record<string, unknown> {
  return JSON.parse(page.doc.querySelector('script#ng-state')?.textContent ?? '{}') as Record<
    string,
    unknown
  >;
}

/** The HTTP transfer cache and TransferState, measured on real page loads. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-transfer-cache-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './transfer-cache-demo.html',
})
export default class TransferCacheDemo {
  private readonly frameBox = viewChild<ElementRef<HTMLElement>>('frameBox');

  // LIVE: the products page, loaded fresh in a frame
  protected show(): void {
    const into = this.frameBox()?.nativeElement;
    if (!into) return;
    openFrame(PRODUCTS, into)
      .waitFor((doc) => doc.querySelector('app-product-list'))
      .then((list) => list.scrollIntoView())
      .catch(() => undefined);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${PRODUCTS}'): the products and the ng-state script in the server HTML`,
      run: async () => {
        const page = await serverPage(PRODUCTS);
        const state = stateOf(page);
        const cached = Object.values(state).filter(
          (entry) => typeof entry === 'object' && entry !== null && 'u' in entry,
        ) as { u: string }[];
        return `products: "${textOf(page, '[data-testid=products]')}" · cached responses in ng-state: ${cached.length} (${cached.map((entry) => entry.u).join(', ')})`;
      },
    },
    {
      code: 'The same page loaded in an iframe: requests the browser really made',
      run: async () => {
        const frame = await loadProducts();
        try {
          return `backend calls in the browser: ${calls(frame)}: only the transferCache: false request`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: 'Then click "Load again" (the app is stable now)',
      run: async () => {
        const frame = await loadProducts();
        try {
          const before = calls(frame);
          frame.doc()!.querySelector<HTMLElement>('[data-testid=reload]')!.click();
          await frame.waitFor(() => calls(frame) > before);
          return `backend calls: ${before} → ${calls(frame)}: the cache only answers until the app is stable`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: `fetch('${LUCKY}'): TransferState by hand`,
      run: async () => {
        const page = await serverPage(LUCKY);
        const shown = textOf(page, '[data-testid=lucky]');
        const inState = String(stateOf(page)['lucky']);
        return `the number in the page is "lucky" in ng-state too: ${shown === inState}`;
      },
    },
    {
      code: `<iframe src="${LUCKY}">: the number the browser shows`,
      run: async () => {
        const frame = openFrame(LUCKY);
        try {
          const shown = await frame.waitFor(
            (doc) =>
              doc.querySelector('app-transfer-cache-demo app-case-list') &&
              doc.querySelector('script#ng-state') &&
              doc.querySelector('[data-testid=lucky]')?.textContent,
          );
          const doc = frame.doc()!;
          const state = JSON.parse(doc.querySelector('script#ng-state')?.textContent ?? '{}') as {
            lucky?: number;
          };
          return `the server's number from ng-state: ${shown === String(state.lucky)}: no new random number in the browser`;
        } finally {
          frame.close();
        }
      },
    },
  ];
}
