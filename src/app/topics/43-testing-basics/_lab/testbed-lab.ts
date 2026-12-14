import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { RamenCounter, RamenPrices } from '../testbed-fixture/ramen-counter';
import { OrderStatus } from '../zoneless-tests/order-status';

// SECTION TESTBED IN THE PAGE
// The real TestBed with its own copy of Angular, bundled on its own like `ng test` does (see
// scripts/build-testing-lab.mjs), so none of it reaches the site's main bundle. Every
// experiment is one test: a fresh testing module, reset afterwards.

TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  teardown: { destroyAfterEach: true },
});

let queue: Promise<unknown> = Promise.resolve();

/** Runs one test at a time: TestBed is a single global object, like in a test file. */
function test<T>(body: () => Promise<T>): Promise<T> {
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

/** The text of an element with spaces tidied, as a test would compare it. */
const textOf = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const find = (root: HTMLElement, selector: string) => textOf(root.querySelector(selector));

/** The message of a thrown error, or null. */
async function failure(fn: () => unknown): Promise<string | null> {
  try {
    await fn();
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

// SECTION TESTBED AND THE COMPONENTFIXTURE

/** The steps of ramen-counter.spec.ts, with what each one saw. */
export const runRamenSpec = () =>
  test(async () => {
    const out: string[] = [];
    TestBed.configureTestingModule({
      imports: [RamenCounter],
      providers: [{ provide: RamenPrices, useValue: { perBowl: 1000 } }],
    });
    const fixture = TestBed.createComponent(RamenCounter);
    out.push(`createComponent → "${textOf(fixture.nativeElement)}"`);
    fixture.componentRef.setInput('customer', 'Goku');
    await fixture.whenStable();
    out.push(
      `setInput('customer', 'Goku') + whenStable → "${find(fixture.nativeElement, '.title')}"`,
    );
    fixture.debugElement.query(By.css('button')).nativeElement.click();
    await fixture.whenStable();
    out.push(
      `click + whenStable → "${find(fixture.nativeElement, '.bowls')}", "${find(fixture.nativeElement, '.total')}"`,
    );
    return out;
  });

export const fixtureCases = {
  firstRender: () =>
    test(async () => {
      TestBed.configureTestingModule({ imports: [RamenCounter] });
      return textOf(TestBed.createComponent(RamenCounter).nativeElement);
    }),

  setInput: () =>
    test(async () => {
      const fixture = TestBed.createComponent(RamenCounter);
      await fixture.whenStable();
      fixture.componentRef.setInput('customer', 'Goku');
      const before = find(fixture.nativeElement, '.title');
      await fixture.whenStable();
      return `right away: "${before}" · after await fixture.whenStable(): "${find(fixture.nativeElement, '.title')}"`;
    }),

  query: () =>
    test(async () => {
      const fixture = TestBed.createComponent(RamenCounter);
      const button = fixture.debugElement.query(By.css('button'));
      button.triggerEventHandler('click');
      button.triggerEventHandler('click');
      await fixture.whenStable();
      return `"${find(fixture.nativeElement, '.bowls')}" · query(By.css('h4')): <${fixture.debugElement.query(By.css('h4')).name}> · queryAll(By.css('p')): ${fixture.debugElement.queryAll(By.css('p')).length}`;
    }),

  fakeService: (realPrice: number) =>
    test(async () => {
      TestBed.configureTestingModule({
        providers: [{ provide: RamenPrices, useValue: { perBowl: 1000 } }],
      });
      const fixture = TestBed.createComponent(RamenCounter);
      fixture.componentInstance.add();
      await fixture.whenStable();
      return `"${find(fixture.nativeElement, '.total')}" · the real price on this page: ${realPrice} yen`;
    }),

  inject: (pagePrices: object) =>
    test(async () => {
      const fixture = TestBed.createComponent(RamenCounter);
      const fromTest = TestBed.inject(RamenPrices);
      const fromComponent = fixture.debugElement.injector.get(RamenPrices);
      return `same as the component's: ${fromTest === fromComponent} · same as this page's: ${fromTest === pagePrices}`;
    }),

  isolation: async () => {
    const first = await test(async () => {
      const fixture = TestBed.createComponent(RamenCounter);
      fixture.componentInstance.add();
      fixture.componentInstance.add();
      await fixture.whenStable();
      return find(fixture.nativeElement, '.bowls');
    });
    const second = await test(async () => {
      const fixture = TestBed.createComponent(RamenCounter);
      await fixture.whenStable();
      return find(fixture.nativeElement, '.bowls');
    });
    return `first test: "${first}" · second test: "${second}"`;
  },
};

// SECTION ZONELESS TESTS

const status = (root: HTMLElement) => find(root, '.status');
const note = (root: HTMLElement) => find(root, '.note');

/** Starts a save in a test and samples the screen. */
export const watchSave = () =>
  test(async () => {
    const fixture = TestBed.createComponent(OrderStatus);
    await fixture.whenStable();
    const out = [`before save(): "${status(fixture.nativeElement)}"`];
    const start = performance.now();
    fixture.componentInstance.save();
    out.push(
      `right after save(): "${status(fixture.nativeElement)}" · isStable(): ${fixture.isStable()}`,
    );
    await fixture.whenStable();
    const waited = Math.round((performance.now() - start) / 100) * 100;
    out.push(
      `after await whenStable(): "${status(fixture.nativeElement)}" · waited about ${waited} ms`,
    );
    return out;
  });

export const zonelessCases = {
  defaults: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      const internals = fixture as unknown as { zonelessEnabled: boolean; autoDetect: boolean };
      return `zoneless: ${internals.zonelessEnabled} · autoDetect: ${internals.autoDetect} · rendered before any detectChanges(): "${status(fixture.nativeElement)}"`;
    }),

  signalChange: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      await fixture.whenStable();
      fixture.componentInstance.status.set('paid');
      const before = status(fixture.nativeElement);
      await fixture.whenStable();
      return `right away: "${before}" · after whenStable(): "${status(fixture.nativeElement)}"`;
    }),

  plainField: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      await fixture.whenStable();
      fixture.componentInstance.note = 'gift wrap';
      await fixture.whenStable();
      const afterStable = note(fixture.nativeElement);
      fixture.detectChanges();
      return `after whenStable(): "${afterStable}" · after detectChanges(): "${note(fixture.nativeElement)}"`;
    }),

  whenStable: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      await fixture.whenStable();
      const idle = await fixture.whenStable();
      fixture.componentInstance.save();
      const busy = await fixture.whenStable();
      return `nothing pending: resolves ${idle} · during save(): resolves ${busy}, screen "${status(fixture.nativeElement)}"`;
    }),

  autoDetectOff: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      return (await failure(() => fixture.autoDetectChanges(false))) ?? 'no error';
    }),

  detectChanges: () =>
    test(async () => {
      const fixture = TestBed.createComponent(OrderStatus);
      await fixture.whenStable();
      fixture.componentInstance.status.set('paid');
      fixture.detectChanges();
      return `right after detectChanges(): "${status(fixture.nativeElement)}": it runs a full appRef.tick() at once`;
    }),
};
