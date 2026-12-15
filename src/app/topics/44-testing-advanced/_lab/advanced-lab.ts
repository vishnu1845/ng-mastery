import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, computed, signal } from '@angular/core';
import '@angular/compiler';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { Order, OrderCard } from '../component-test/order-card';
import { debounce } from '../fake-timers/debounce';
import { authGuard, KitchenPage, ROUTES, Session } from '../guard-router-test/auth';
import { MenuBoard } from '../harnesses/menu-board';
import { OrderCardHarness } from '../harnesses/order-card-harness';
import { MenuApi } from '../http-testing/menu-api';
import { Analytics, Checkout, PaymentApi } from '../mocking/checkout';
import { Highlight } from '../pipe-directive-test/highlight';
import { YenPipe } from '../pipe-directive-test/yen.pipe';
import { CartService, PriceList } from '../service-test/cart-service';
import { OrderTotals } from '../signals-test/order-totals';

// SECTION TESTBED FOR TOPIC 44
// The real TestBed, HttpTestingController, RouterTestingHarness and CDK harnesses, with their
// own copy of Angular, bundled apart from the app (scripts/build-testing-lab.mjs) like
// `ng test` does. Each experiment is one test: fresh testing module, reset afterwards.

TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  teardown: { destroyAfterEach: true },
});

let queue: Promise<unknown> = Promise.resolve();

function test<T>(body: () => Promise<T> | T): Promise<T> {
  const run = queue.then(async () => {
    try {
      return await body();
    } finally {
      TestBed.resetTestingModule();
    }
  });
  queue = run.catch(() => undefined);
  return run;
}

const textOf = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** The first line of a thrown error, or "no error". */
function failure(fn: () => unknown): string {
  try {
    fn();
    return 'no error';
  } catch (error) {
    return (error instanceof Error ? error.message : String(error)).split('\n')[0];
  }
}

async function asyncFailure(fn: () => Promise<unknown>): Promise<string> {
  try {
    await fn();
    return 'no error';
  } catch (error) {
    return (error instanceof Error ? error.message : String(error)).split('\n')[0];
  }
}

const RAMEN = { name: 'Ramen', price: 980 };

// SECTION COMPONENT TESTS

export const componentCases = {
  missingInput: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderCard);
      return asyncFailure(() => fixture.whenStable());
    }),

  inputs: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderCard);
      fixture.componentRef.setInput('item', RAMEN);
      fixture.componentRef.setInput('quantity', 2);
      await fixture.whenStable();
      return `"${textOf(fixture.nativeElement.querySelector('.total'))}"`;
    }),

  unknownInput: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderCard);
      const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      try {
        const thrown = failure(() => fixture.componentRef.setInput('price', 980));
        return `thrown: ${thrown} · console.error: ${String(logged.mock.calls[0]?.[0] ?? 'nothing').split('. ')[0]}`;
      } finally {
        logged.mockRestore();
      }
    }),

  output: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderCard);
      fixture.componentRef.setInput('item', { name: 'Gyoza', price: 450 });
      const orders: Order[] = [];
      fixture.componentInstance.ordered.subscribe((order) => orders.push(order));
      await fixture.whenStable();
      fixture.nativeElement.querySelector('button').click();
      fixture.nativeElement.querySelector('button').click();
      return `emitted: ${JSON.stringify(orders)}`;
    }),

  host: () =>
    test(async () => {
      @Component({
        imports: [OrderCard],
        template: `<app-order-card [item]="item" [quantity]="3" (ordered)="last = $event" />`,
      })
      class Host {
        item = { name: 'Mochi', price: 300 };
        last: Order | null = null;
      }
      const fixture = TestBed.createComponent(Host);
      await fixture.whenStable();
      const card = fixture.debugElement.query(By.directive(OrderCard));
      card.query(By.css('button')).nativeElement.click();
      return `child found with By.directive: ${card.componentInstance instanceof OrderCard} · "${textOf(card.nativeElement.querySelector('.total'))}" · host got: ${JSON.stringify(fixture.componentInstance.last)}`;
    }),
};

// SECTION SERVICE TESTS

export const serviceCases = {
  withoutInjector: () => test(() => failure(() => new CartService())),

  inject: () =>
    test(() => {
      const cart = TestBed.inject(CartService);
      cart.add('Ramen');
      cart.add('Gyoza');
      return `total: ${cart.total()} · same instance twice: ${TestBed.inject(CartService) === cart}`;
    }),

  fresh: async () => {
    const first = await test(() => {
      const cart = TestBed.inject(CartService);
      cart.add('Ramen');
      return cart.total();
    });
    const second = await test(() => TestBed.inject(CartService).total());
    return `first test: ${first} · next test: ${second}`;
  },

  fakeDependency: () =>
    test(() => {
      TestBed.configureTestingModule({
        providers: [{ provide: PriceList, useValue: { priceOf: () => 100 } }],
      });
      const cart = TestBed.inject(CartService);
      cart.add('Ramen');
      cart.add('Ramen');
      return `total with a fake PriceList: ${cart.total()}`;
    }),

  injectionContext: () =>
    test(() => {
      const cart = TestBed.runInInjectionContext(() => new CartService());
      cart.add('Gyoza');
      return `runInInjectionContext(() => new CartService()): total ${cart.total()} · the same as TestBed.inject(): ${cart === TestBed.inject(CartService)}`;
    }),
};

// SECTION MOCKING

export const mockingCases = {
  live: (answer: 'paid' | 'declined' | 'throws') =>
    test(async () => {
      const charge =
        answer === 'throws'
          ? vi.fn().mockRejectedValue(new Error('Network down'))
          : vi.fn().mockResolvedValue(answer);
      TestBed.configureTestingModule({
        providers: [{ provide: PaymentApi, useValue: { charge } }],
      });
      const result = await TestBed.inject(Checkout).pay(1960);
      return `pay(1960) → "${result}" · charge called ${charge.mock.calls.length} time · analytics: ${TestBed.inject(Analytics).events.join(', ')}`;
    }),

  useValue: () =>
    test(async () => {
      const charge = vi.fn().mockResolvedValue('paid');
      TestBed.configureTestingModule({
        providers: [{ provide: PaymentApi, useValue: { charge } }],
      });
      const result = await TestBed.inject(Checkout).pay(1960);
      return `result: ${result} · charge calls: ${JSON.stringify(charge.mock.calls)} · events: ${TestBed.inject(Analytics).events.join(', ')}`;
    }),

  rejected: () =>
    test(async () => {
      TestBed.configureTestingModule({
        providers: [
          {
            provide: PaymentApi,
            useValue: { charge: vi.fn().mockRejectedValue(new Error('Card declined')) },
          },
        ],
      });
      const track = vi.spyOn(TestBed.inject(Analytics), 'track');
      const result = await TestBed.inject(Checkout).pay(1960);
      return `result: ${result} · track called with: ${JSON.stringify(track.mock.calls)}`;
    }),

  spyCallsThrough: () =>
    test(async () => {
      TestBed.configureTestingModule({
        providers: [{ provide: PaymentApi, useValue: { charge: async () => 'paid' } }],
      });
      const analytics = TestBed.inject(Analytics);
      vi.spyOn(analytics, 'track');
      await TestBed.inject(Checkout).pay(500);
      const passed = analytics.events.length;
      vi.spyOn(analytics, 'track').mockImplementation(() => undefined);
      await TestBed.inject(Checkout).pay(500);
      return `vi.spyOn: real track() ran, events: ${passed} · with mockImplementation: still ${analytics.events.length}`;
    }),

  sequence: () =>
    test(async () => {
      const charge = vi
        .fn()
        .mockResolvedValueOnce('declined')
        .mockResolvedValueOnce('paid')
        .mockResolvedValue('paid again');
      TestBed.configureTestingModule({
        providers: [{ provide: PaymentApi, useValue: { charge } }],
      });
      const checkout = TestBed.inject(Checkout);
      const results = [await checkout.pay(1), await checkout.pay(1), await checkout.pay(1)];
      return results.join(' → ');
    }),

  useClass: () =>
    test(async () => {
      class FakePaymentApi {
        async charge(amount: number) {
          return amount > 5000 ? 'declined' : 'paid';
        }
      }
      TestBed.configureTestingModule({
        providers: [{ provide: PaymentApi, useClass: FakePaymentApi }],
      });
      const checkout = TestBed.inject(Checkout);
      return `1960 yen: ${await checkout.pay(1960)} · 9000 yen: ${await checkout.pay(9000)} · instance: ${TestBed.inject(PaymentApi).constructor.name}`;
    }),
};

// SECTION HTTP TESTS

function httpSetup() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  return { http: TestBed.inject(HttpTestingController), api: TestBed.inject(MenuApi) };
}

export const httpCases = {
  flush: () =>
    test(async () => {
      const { http, api } = httpSetup();
      const menu = firstValueFrom(api.menu(2));
      const request = http.expectOne((req) => req.url === '/api/menu');
      const seen = `${request.request.method} ${request.request.urlWithParams}`;
      request.flush([RAMEN]);
      return `request: ${seen} · response: ${JSON.stringify(await menu)}`;
    }),

  noRequestSent: () =>
    test(async () => {
      const { http, api } = httpSetup();
      api.menu(); // never subscribed: cold observable, no request
      return failure(() => http.expectOne('/api/menu'));
    }),

  verify: () =>
    test(async () => {
      const { http, api } = httpSetup();
      api.menu().subscribe();
      const message = failure(() => http.verify());
      http.match(() => true).forEach((request) => request.flush([]));
      return message;
    }),

  serverError: () =>
    test(async () => {
      const { http, api } = httpSetup();
      const menu = firstValueFrom(api.menu());
      http
        .expectOne((req) => req.url === '/api/menu')
        .flush('Kitchen on fire', {
          status: 500,
          statusText: 'Server Error',
        });
      try {
        await menu;
        return 'no error';
      } catch (error) {
        const response = error as HttpErrorResponse;
        return `${response.name} · status ${response.status} · ${response.message}`;
      }
    }),

  post: () =>
    test(async () => {
      const { http, api } = httpSetup();
      const added = firstValueFrom(api.addItem({ name: 'Mochi', price: 300 }));
      const request = http.expectOne({ method: 'POST', url: '/api/menu' });
      const body = JSON.stringify(request.request.body);
      request.flush({ name: 'Mochi', price: 300 });
      await added;
      return `body sent: ${body} · match by method + url: found`;
    }),
};

// SECTION SIGNALS

export const signalCases = {
  computed: () => {
    const bowls = signal(2);
    const total = computed(() => bowls() * 980);
    const first = total();
    bowls.set(3);
    return `${first} → ${total()}: no TestBed, no injector needed`;
  },

  effectOutside: () => failure(() => new OrderTotals()),

  effectTick: () =>
    test(() => {
      const totals = TestBed.runInInjectionContext(() => new OrderTotals());
      const steps = [`created: ${JSON.stringify(totals.log)}`];
      TestBed.tick();
      steps.push(`tick(): ${JSON.stringify(totals.log)}`);
      totals.bowls.set(3);
      steps.push(`set(3): ${JSON.stringify(totals.log)}`);
      TestBed.tick();
      steps.push(`tick(): ${JSON.stringify(totals.log)}`);
      return steps.join(' · ');
    }),

  batched: () =>
    test(() => {
      const totals = TestBed.runInInjectionContext(() => new OrderTotals());
      TestBed.tick();
      totals.bowls.set(1);
      totals.bowls.set(2);
      totals.bowls.set(3);
      TestBed.tick();
      return `3 sets, one tick: ${JSON.stringify(totals.log)}`;
    }),

  component: () =>
    test(async () => {
      @Component({ template: `<p>{{ count() }} bowls · {{ total() }} yen</p>` })
      class Counter {
        readonly count = signal(1);
        readonly total = computed(() => this.count() * 980);
      }
      const fixture = TestBed.createComponent(Counter);
      await fixture.whenStable();
      fixture.componentInstance.count.set(4);
      const before = textOf(fixture.nativeElement);
      await fixture.whenStable();
      return `right after set(4): "${before}" · after whenStable(): "${textOf(fixture.nativeElement)}"`;
    }),
};

// SECTION PIPES AND DIRECTIVES

@Component({
  imports: [Highlight, YenPipe],
  template: `
    <p [appHighlight]="color()">{{ 1234.4 | yen }}</p>
    <p appHighlight>{{ null | yen }}</p>
    <p>Tea</p>
  `,
})
class PipeHost {
  readonly color = signal('gold');
}

export const pipeDirectiveCases = {
  pipeDirect: () => {
    const pipe = new YenPipe();
    return `${pipe.transform(1234.4)} · ${pipe.transform(980)} · ${pipe.transform(null)}`;
  },

  pipeInTemplate: () =>
    test(async () => {
      const fixture = TestBed.createComponent(PipeHost);
      await fixture.whenStable();
      return [...fixture.nativeElement.querySelectorAll('p')]
        .map((p) => `"${textOf(p)}"`)
        .join(' · ');
    }),

  directive: () =>
    test(async () => {
      const fixture = TestBed.createComponent(PipeHost);
      await fixture.whenStable();
      const painted = fixture.debugElement.queryAll(By.directive(Highlight));
      return `By.directive(Highlight): ${painted.length} of 3 paragraphs · ${painted.map((p) => p.nativeElement.style.backgroundColor).join(', ')}`;
    }),

  directiveInput: () =>
    test(async () => {
      const fixture = TestBed.createComponent(PipeHost);
      await fixture.whenStable();
      fixture.componentInstance.color.set('tomato');
      await fixture.whenStable();
      const first = fixture.debugElement.query(By.directive(Highlight));
      return `after color.set('tomato'): ${first.nativeElement.style.backgroundColor} · directive instance: ${first.injector.get(Highlight).appHighlight()}`;
    }),
};

// SECTION GUARDS AND ROUTING

export const routerCases = {
  navigate: (user: string | null) =>
    test(async () => {
      TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] });
      TestBed.inject(Session).user.set(user);
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/kitchen');
      const screen = [...(harness.routeNativeElement?.children ?? [])].map(textOf).join(' / ');
      return `router.url: ${TestBed.inject(Router).url} · screen: "${screen}"`;
    }),

  guest: () =>
    test(async () => {
      TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] });
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/kitchen');
      return `asked for /kitchen · router.url: ${TestBed.inject(Router).url} · screen: "${textOf(harness.routeNativeElement)}"`;
    }),

  signedIn: () =>
    test(async () => {
      TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] });
      TestBed.inject(Session).user.set('Sanji');
      const harness = await RouterTestingHarness.create();
      const page = await harness.navigateByUrl('/kitchen', KitchenPage);
      const screen = [...(harness.routeNativeElement?.children ?? [])].map(textOf).join(' / ');
      return `component: ${page instanceof KitchenPage ? 'KitchenPage' : 'other'} · "${screen}"`;
    }),

  guardFunction: () =>
    test(() => {
      TestBed.configureTestingModule({ providers: [provideRouter(ROUTES)] });
      const run = () =>
        TestBed.runInInjectionContext(() =>
          authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        );
      const guest = run();
      TestBed.inject(Session).user.set('Zoro');
      const user = run();
      return `guest: ${guest instanceof UrlTree ? `UrlTree ${guest.toString()}` : guest} · signed in: ${user}`;
    }),

  guardOutside: () =>
    failure(() => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)),
};

// SECTION FAKE TIMERS (synchronous, so the page's own timers are never faked across a task)

/**
 * vi's fake timers read their settings from the test runner's state. Outside `ng test` there is no
 * runner, so for the length of one case the lab provides Vitest's defaults, then removes them.
 */
function withFakeTimers<T>(toFake: ('setTimeout' | 'clearTimeout' | 'Date')[], body: () => T): T {
  const scope = globalThis as { __vitest_worker__?: unknown };
  scope.__vitest_worker__ = { config: { fakeTimers: { loopLimit: 10_000 } } };
  vi.useFakeTimers({ toFake });
  try {
    return body();
  } finally {
    vi.useRealTimers();
    delete scope.__vitest_worker__;
  }
}

export const timerCases = {
  debounce: () =>
    withFakeTimers(['setTimeout', 'clearTimeout'], () => {
      const search = vi.fn();
      const typed = debounce(search, 300);
      typed('R');
      typed('Ra');
      typed('Ram');
      const pending = vi.getTimerCount();
      vi.advanceTimersByTime(299);
      const at299 = search.mock.calls.length;
      vi.advanceTimersByTime(1);
      return `timers pending: ${pending} · calls after 299 ms: ${at299} · after 300 ms: ${JSON.stringify(search.mock.calls)}`;
    }),

  speed: () => {
    const start = performance.now();
    return withFakeTimers(['setTimeout', 'clearTimeout'], () => {
      const done = vi.fn();
      setTimeout(done, 60_000);
      vi.advanceTimersByTime(60_000);
      const ms = performance.now() - start;
      return `a 60-second timer fired: ${done.mock.calls.length === 1} · real time spent: ${ms < 50 ? 'under 50 ms' : `${Math.round(ms)} ms`}`;
    });
  },

  systemTime: () =>
    withFakeTimers(['Date'], () => {
      vi.setSystemTime(new Date('2030-04-01T09:00:00Z'));
      return `new Date(): ${new Date().toISOString()}`;
    }),

  restored: () =>
    `after useRealTimers(): new Date() is the real time again: ${Math.abs(Date.now() - performance.timeOrigin - performance.now()) < 60_000}`,

  noRunner: () => failure(() => vi.useFakeTimers()),

  fakeAsyncWithoutZone: () => failure(() => fakeAsync(() => undefined)()),
};

// SECTION HARNESSES

export const harnessCases = {
  read: () =>
    test(async () => {
      const fixture = TestBed.createComponent(MenuBoard);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      const cards = await loader.getAllHarnesses(OrderCardHarness);
      const names = await Promise.all(cards.map((card) => card.getName()));
      return `cards: ${cards.length} · names: ${names.join(', ')}`;
    }),

  filter: () =>
    test(async () => {
      const fixture = TestBed.createComponent(MenuBoard);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      const gyoza = await loader.getHarness(OrderCardHarness.with({ name: 'Gyoza' }));
      return `with({ name: 'Gyoza' }) → "${await gyoza.getTotal()}"`;
    }),

  click: () =>
    test(async () => {
      const fixture = TestBed.createComponent(MenuBoard);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      const ramen = await loader.getHarness(OrderCardHarness.with({ name: 'Ramen' }));
      await ramen.order();
      return `after order(), no whenStable() call: "${textOf(fixture.nativeElement.querySelector('.last'))}"`;
    }),

  missing: () =>
    test(async () => {
      const fixture = TestBed.createComponent(MenuBoard);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      try {
        await loader.getHarness(OrderCardHarness.with({ name: 'Sushi' }));
        return 'no error';
      } catch (error) {
        return (error as Error).message
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .join(' ');
      }
    }),

  optional: () =>
    test(async () => {
      const fixture = TestBed.createComponent(MenuBoard);
      const loader = TestbedHarnessEnvironment.loader(fixture);
      const sushi = await loader.getHarnessOrNull(OrderCardHarness.with({ name: 'Sushi' }));
      const has = await loader.hasHarness(OrderCardHarness.with({ name: /^R/ }));
      return `getHarnessOrNull(Sushi): ${sushi} · hasHarness(name /^R/): ${has}`;
    }),
};

// SECTION UNIT VS END-TO-END SPEED

/** One component test, timed: create, click, read. */
export const timedUnitTest = () =>
  test(async () => {
    const start = performance.now();
    const fixture = TestBed.createComponent(MenuBoard);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();
    const text = textOf(fixture.nativeElement.querySelector('.last'));
    return { text, ms: performance.now() - start };
  });
