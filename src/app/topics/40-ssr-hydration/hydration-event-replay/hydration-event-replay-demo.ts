import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { Frame, openFrame } from '../_shared/frame';
import { hydrate } from '../_shared/hydration-sandbox';
import { buildName, serverPage } from '../_shared/server-html';
import { GREETING_HTML, Greeting, GreetingChanged } from './greeting';

const SLOW = '/ssr-hydration/hydration-event-replay/slow';

/** The first line of an error message (Angular's hydration errors are long). */
const firstLine = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).split('\n')[0];

/** Hydration and event replay, measured in a sandbox app and in a real (framed) page load. */
@Component({
  imports: [CaseList, RouterOutlet],
  selector: 'app-hydration-event-replay-demo',
  styleUrl: '../_shared/ssr-lesson.scss',
  templateUrl: './hydration-event-replay-demo.html',
})
export default class HydrationEventReplayDemo {
  private readonly frameBox = viewChild<ElementRef<HTMLElement>>('frameBox');
  private frame: Frame | null = null;
  private watcher = 0;
  protected readonly status = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.watcher));
  }

  // LIVE: load the slow page in a frame, and watch it until it is hydrated
  protected load(): void {
    const box = this.frameBox()?.nativeElement;
    if (!box) return;
    clearInterval(this.watcher);
    this.frame = openFrame(SLOW, box);
    const started = performance.now();
    this.status.set('loading…');
    let replayed = false;
    this.watcher = window.setInterval(() => {
      const doc = this.frame?.doc();
      const state = doc?.querySelector('[data-testid=state]')?.textContent?.trim();
      const like = doc?.querySelector('[data-testid=like]');
      const likes = like?.textContent?.trim();
      if (!state || !likes) return;
      const ms = Math.round(performance.now() - started);
      this.status.set(`${(ms / 1000).toFixed(1)} s · ${state} · ${likes}`);
      if (state === 'Hydrated' && !like?.hasAttribute('jsaction')) {
        // one more poll: a replayed click shows on the tick after jsaction is removed
        if (!replayed) {
          replayed = true;
          return;
        }
        clearInterval(this.watcher);
        doc?.querySelector('app-like-counter')?.scrollIntoView();
      }
    }, 100);
  }

  protected readonly cases: Case[] = [
    {
      code: 'Hydrate <app-greeting> on the server HTML: are the elements reused?',
      run: async () => {
        const app = await hydrate(Greeting, GREETING_HTML);
        try {
          return `<p> reused: ${app.reused('.msg')} · <button> reused: ${app.reused('button')}`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: 'The same HTML, an app without provideClientHydration()',
      run: async () => {
        const app = await hydrate(Greeting, GREETING_HTML, { hydration: false });
        try {
          return `<p> reused: ${app.reused('.msg')} · <button> reused: ${app.reused('button')}: thrown away and created again`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: 'After hydration: click the server-rendered <button>',
      run: async () => {
        const app = await hydrate(Greeting, GREETING_HTML);
        try {
          app.host.querySelector('button')!.click();
          await app.appRef.whenStable();
          return `"${app.host.querySelector('button')!.textContent}": the listener is attached`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: 'The template starts with <div>, the server sent <p>',
      run: async () => {
        try {
          const app = await hydrate(GreetingChanged, { html: GREETING_HTML.html, ngh: [{}] });
          const first = app.host.firstElementChild?.tagName.toLowerCase();
          app.destroy();
          return `${buildName()} build: no check · the element stays a <${first}>`;
        } catch (error) {
          return `${buildName()} build: throws ${firstLine(error)}`;
        }
      },
    },
    {
      code: `fetch('${SLOW}'): what the server adds for hydration and event replay`,
      run: async () => {
        const page = await serverPage(SLOW);
        const button = page.doc.querySelector('[data-testid=like]');
        const host = page.doc.querySelector('app-like-counter');
        return `<app-like-counter ngh="…">: ${host?.hasAttribute('ngh')} · <button jsaction="${button?.getAttribute('jsaction')}"> · the event-capture script inline: ${page.html.includes('__jsaction_bootstrap')}`;
      },
    },
    {
      code: `<iframe src="${SLOW}">: click the button before hydration (the resolver waits 1.5 s)`,
      run: async () => {
        const frame = openFrame(SLOW);
        try {
          const button = await frame.waitFor((doc) => {
            const state = doc.querySelector('[data-testid=state]')?.textContent?.trim();
            return (
              state === 'Server HTML, not hydrated yet' &&
              doc.querySelector<HTMLElement>('[data-testid=like]')
            );
          });
          button.click();
          const clickedBefore = button.textContent?.trim();
          // Angular replays the stored events once the app is stable, then removes jsaction
          await frame.waitFor((doc) => {
            const like = doc.querySelector('[data-testid=like]');
            return like && !like.hasAttribute('jsaction');
          });
          // the replayed click changed a signal: the screen updates on the next tick
          await new Promise((resolve) => setTimeout(resolve, 300));
          const likes = frame.doc()?.querySelector('[data-testid=like]')?.textContent?.trim();
          return `right after the click: "${clickedBefore}" · after hydration: "${likes}": the click was replayed`;
        } finally {
          frame.close();
        }
      },
    },
  ];
}
