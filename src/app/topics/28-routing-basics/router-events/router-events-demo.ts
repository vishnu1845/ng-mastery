import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Event,
  EventType,
  NavigationCancel,
  NavigationCancellationCode,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { MiniBrowser } from '../_shared/mini-browser';
import { inSandbox } from '../_shared/sandbox';
import { ShopPage } from '../_shared/sandbox-pages';

/** EventType is a numeric enum: EventType[0] is "NavigationStart". Class names don't survive minifying. */
function eventName(event: Event): string {
  return EventType[event.type];
}

/** The last event of a navigation. A guard's redirect cancels it, but another one follows. */
function isEnd(event: Event): boolean {
  if (event instanceof NavigationCancel) return event.code !== NavigationCancellationCode.Redirect;
  return (
    event instanceof NavigationEnd ||
    event instanceof NavigationError ||
    event instanceof NavigationSkipped
  );
}

interface Logged {
  name: string;
  ms: number;
  count: number;
}

/** Every event the Router sends during one navigation, with the time it arrived. */
@Component({
  imports: [RouterLink, RouterOutlet, MiniBrowser, CaseList],
  selector: 'app-router-events-demo',
  styleUrl: './router-events-demo.scss',
  templateUrl: './router-events-demo.html',
})
export default class RouterEventsDemo {
  private readonly router = inject(Router);

  // ONE LINE PER EVENT TYPE: ActivationEnd fires once per route level, so repeats are counted
  protected readonly events = signal<Logged[]>([]);
  private started = 0;
  private finished = true;

  // A LOADING BAR: the router's current navigation, as a signal
  protected readonly navigating = computed(() => this.router.currentNavigation() !== null);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      // A NEW NAVIGATION after the last one ended: start a fresh log
      const isNew = event instanceof NavigationStart || event instanceof NavigationSkipped;
      if (isNew && this.finished) {
        this.finished = false;
        this.started = performance.now();
        this.events.set([]);
      }
      if (isEnd(event)) this.finished = true;
      const name = eventName(event);
      const ms = Math.round(performance.now() - this.started);
      this.events.update((list) =>
        list.some((line) => line.name === name)
          ? list.map((line) => (line.name === name ? { ...line, count: line.count + 1 } : line))
          : [...list, { name, ms, count: 1 }],
      );
    });
  }

  protected readonly cases: Case[] = [
    {
      code: "// a resolver that fails\n[{ path: 'shop', component: ShopPage, resolve: { data: () => { throw new Error('API down') } } }]\nrouter.navigateByUrl('/shop')",
      run: () =>
        inSandbox(
          [
            {
              path: 'shop',
              component: ShopPage,
              resolve: {
                data: () => {
                  throw new Error('API down');
                },
              },
            },
          ],
          async (box) => {
            const seen: string[] = [];
            box.router.events.subscribe((event) => seen.push(eventName(event)));
            const result = await box
              .go('/shop')
              .catch((error: Error) => `throws "${error.message}"`);
            return `${result} · events: ${seen.filter((name) => name.startsWith('Navigation')).join(', ')}`;
          },
        ),
    },
  ];
}
