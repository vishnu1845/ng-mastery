import { ApplicationRef, Component, ElementRef, inject, isDevMode, viewChild } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Frame, openFrame } from '../_shared/frame';
import { hasElement, serverPage, textOf } from '../_shared/server-html';

const LESSON = '/ssr-hydration/incremental-hydration';
const PAGE = `${LESSON}/reviews`;

type FrameWindow = Window & {
  chunksLoaded?: string[];
  ngDevMode?: { deferBlocksWithIncrementalHydration?: number };
};

const box = (doc: Document, label: string) =>
  doc.querySelector<HTMLElement>(`[data-box="${label}"]`);
const hydrated = (doc: Document, label: string) =>
  box(doc, label)?.closest('[data-hydrated]')?.getAttribute('data-hydrated') === 'true';
const chunks = (frame: Frame) =>
  (frame.frame.contentWindow as FrameWindow | null)?.chunksLoaded ?? [];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Opens the page in a frame and waits until Angular has started on it. */
async function loadPage(): Promise<Frame> {
  const frame = openFrame(PAGE);
  await frame.waitFor(
    (doc) => doc.querySelector('app-root')?.getAttribute('ng-version') && box(doc, 'hydrate never'),
  );
  // Angular has started when the main app hydrated: the demo's own buttons work then
  await frame.waitFor((doc) => doc.querySelector('app-incremental-hydration-demo app-case-list'));
  await wait(500);
  return frame;
}

/** Incremental hydration, measured: which blocks hydrate, when, and which chunks they download. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-incremental-hydration-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './incremental-hydration-demo.html',
})
export default class IncrementalHydrationDemo {
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);
  private readonly frameBox = viewChild<ElementRef<HTMLElement>>('frameBox');

  // LIVE: the page in a frame, to click and scroll
  protected show(): void {
    const into = this.frameBox()?.nativeElement;
    if (!into) return;
    const frame = openFrame(PAGE, into);
    frame
      .waitFor((doc) => doc.querySelector('app-product-reviews'))
      .then((reviews) => reviews.scrollIntoView())
      .catch(() => undefined);
  }

  protected readonly cases: Case[] = [
    {
      code: `fetch('${PAGE}'): what the server rendered for each block`,
      run: async () => {
        const page = await serverPage(PAGE);
        return `hydrate on interaction: "${textOf(page, '[data-box="hydrate on interaction"]')}" · plain @defer: "${textOf(page, '[data-testid=placeholder]')}", its content: ${hasElement(page, '[data-box="plain @defer"]')}`;
      },
    },
    {
      code: 'The page in an iframe, loaded, nothing clicked yet',
      run: async () => {
        const frame = await loadPage();
        try {
          const doc = frame.doc()!;
          return `${isDevMode() ? 'development' : 'production'} build: interaction box hydrated: ${hydrated(doc, 'hydrate on interaction')} · like-box chunk loaded: ${chunks(frame).includes('like-box')}`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: 'Click the "hydrate on interaction" button',
      run: async () => {
        const frame = await loadPage();
        try {
          box(frame.doc()!, 'hydrate on interaction')!.click();
          const text = await frame.waitFor(
            (doc) =>
              hydrated(doc, 'hydrate on interaction') &&
              box(doc, 'hydrate on interaction')?.textContent?.trim(),
          );
          return `hydrated · like-box chunk loaded: ${chunks(frame).includes('like-box')} · "${text}": the click was replayed`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: 'Click the "hydrate never" button',
      run: async () => {
        const frame = await loadPage();
        try {
          box(frame.doc()!, 'hydrate never')!.click();
          await wait(500);
          const doc = frame.doc()!;
          return `hydrated: ${hydrated(doc, 'hydrate never')} · "${box(doc, 'hydrate never')?.textContent?.trim()}": it stays static HTML`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: 'Scroll the "hydrate on viewport" block (900px further down) into view',
      run: async () => {
        const frame = await loadPage();
        try {
          const before = hydrated(frame.doc()!, 'hydrate on viewport');
          box(frame.doc()!, 'hydrate on viewport')!.scrollIntoView();
          await frame.waitFor((doc) => hydrated(doc, 'hydrate on viewport'));
          return `before: hydrated ${before} · after scrolling: hydrated true`;
        } finally {
          frame.close();
        }
      },
    },
    {
      code: 'router.navigateByUrl(…/reviews) in this tab: no server HTML to hydrate',
      run: async () => {
        await this.router.navigateByUrl(PAGE);
        try {
          await this.appRef.whenStable();
          await wait(300); // the blocks fall back to their default trigger: on idle
          return `"hydrate on interaction" block rendered without a click: ${hydrated(document, 'hydrate on interaction')} · "hydrate never" block rendered: ${hydrated(document, 'hydrate never')}`;
        } finally {
          await this.router.navigateByUrl(LESSON);
        }
      },
    },
    {
      code: 'ngDevMode.deferBlocksWithIncrementalHydration in the framed page',
      run: async () => {
        const frame = await loadPage();
        try {
          const stats = (frame.frame.contentWindow as FrameWindow).ngDevMode;
          return stats
            ? `development build: ${stats.deferBlocksWithIncrementalHydration} blocks with hydrate triggers`
            : 'production build: ngDevMode is off';
        } finally {
          frame.close();
        }
      },
    },
  ];
}
