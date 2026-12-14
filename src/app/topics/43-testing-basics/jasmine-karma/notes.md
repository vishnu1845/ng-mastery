## Definition

Until Angular 20, `ng new` set up **Karma** (a test runner that opens a real browser) with **Jasmine** (the test [[framework|framework]]: `describe`, `it`, `expect`, spies). Since v21 new projects use [[vitest|Vitest]], but most existing apps still have Karma and Jasmine, so you will read and write this style for years. The structure is the same (`describe`, `it`, `beforeEach`, `expect`, [[testbed|TestBed]]); the differences are the spy API and a few [[matcher|matchers]]. Angular ships a schematic that rewrites Jasmine tests to Vitest.

## Example

```ts
// Jasmine (Karma)
const prices = jasmine.createSpyObj('PriceApi', ['perBowl']);
prices.perBowl.and.returnValue(980);
expect(shop.isOpen).toBeTrue();
expect(log.calls.count()).toBe(1);

// Vitest, as ng generate @schematics/angular:refactor-jasmine-vitest writes it
const prices = { perBowl: vi.fn().mockName('PriceApi.perBowl') };
prices.perBowl.mockReturnValue(980);
expect(shop.isOpen).toBe(true);
expect(vi.mocked(log).mock.calls.length).toBe(1);
```

## Key points

- **Measured in the demo** (the Vitest side, run for real):

  | Measured                                               | Result                                                                |
  | ------------------------------------------------------ | --------------------------------------------------------------------- |
  | `expect(true).toBeTrue()` in Vitest                    | `Invalid Chai property: toBeTrue. Did you mean "toBeTruthy"?`         |
  | Jasmine's `spy.and` and `spy.calls` on a `vi.fn()`     | both `undefined`                                                      |
  | `vi.spyOn(shop, 'order')`, then `shop.order('Naruto')` | returned 1: **the real method ran**, and the spy saw 1 call           |
  | `vi.spyOn(…).mockReturnValue(undefined)`               | returned `undefined`, the real method did not run (Jasmine's default) |
  | The Vitest side of 7 Jasmine → Vitest pairs            | 7 passed, 0 failed                                                    |
  | `typeof jasmine`, `typeof describe` on a normal page   | `undefined`: test globals exist only inside the runner                |

- **The big trap:** Jasmine's `spyOn(obj, 'method')` **replaces** the method (it returns `undefined`) unless you add `.and.callThrough()`. Vitest's `vi.spyOn()` **calls the real method** unless you mock it. That is why the official schematic turns `spyOn(console, 'log')` into `vi.spyOn(console, 'log').mockReturnValue(undefined)`.
- **Quick map:** `jasmine.createSpy()` → `vi.fn()`, `and.returnValue()` → `mockReturnValue()`, `and.callFake()` → `mockImplementation()`, `calls.count()` → `mock.calls.length`, `calls.mostRecent().args` → `mock.lastCall`, `toBeTrue()` → `toBe(true)`, `jasmine.any()` → `expect.any()`, `jasmine.objectContaining()` → `expect.objectContaining()`, `fakeAsync`/`tick` → `vi.useFakeTimers()`/`vi.advanceTimersByTime()`.
- **Migrating:** `ng generate @schematics/angular:refactor-jasmine-vitest` rewrites the spec files and leaves TODO comments where it can't. Then switch the `test` target to `@angular/build:unit-test` and remove the Karma packages. (That builder can also run Karma, with `runner: 'karma'`, as a first step.)
- **Karma vs Vitest:** Karma always runs in a real browser and was deprecated in 2023. Vitest runs in jsdom by default (faster, no browser), or in a real browser with `browsers: ['chromium']` and Playwright.
- Interview angle: know both. "We are on Karma and Jasmine; new tests are the same shape in Vitest; the spy API and call-through default are what change."

## Say it like this

"Apps made before version 21 test with Karma, which runs tests in a real browser, and Jasmine, which gives describe, it, expect and spies. Vitest keeps the same shape, so moving is mostly the spy API, and Angular has a schematic that rewrites the files. The trap is spies: Jasmine's spyOn replaces the method, while vi.spyOn calls the real one. In the demo, the Vitest spy returned ticket 1 because the real method ran, and the Jasmine-only matcher toBeTrue failed with Invalid Chai property."
