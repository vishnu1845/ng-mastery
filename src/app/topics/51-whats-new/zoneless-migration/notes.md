## Definition

A [[zoneless]] app runs [[change-detection|change detection]] only when Angular is told something changed: a [[signal|signal]] the [[template|template]] reads, `markForCheck()`, a template event, `AsyncPipe`, or a finished `httpResource`. With [[zone-js|Zone.js]], any timer, promise or event started it. So **migrating to zoneless** means finding code that changed plain fields from timers, promises or third-party callbacks, and making it tell Angular: use a signal, or call `markForCheck()`. Then remove `provideZoneChangeDetection()` and the `zone.js` polyfill.

## Example

```ts
// app.config.ts: before
providers: [provideZoneChangeDetection({ eventCoalescing: true })]; // + "zone.js" in angular.json polyfills

// after: zoneless is the default since v21, nothing to add (or say it: provideZonelessChangeDetection())
providers: [];
```

```ts
// before: worked only because Zone.js patched setTimeout
setTimeout(() => this.orders++, 10);

// after, fix 1: a signal
readonly orders = signal(0);
setTimeout(() => this.orders.update((n) => n + 1), 10);

// after, fix 2: keep the field, tell Angular
setTimeout(() => { this.orders++; this.cdr.markForCheck(); }, 10);
```

## Key points

- **Measured in the demo** (the same `OrderBell` [[component|component]] in this zoneless app, and in a small Zone.js app):

| Measured                                                            | Result                                                         |
| ------------------------------------------------------------------- | -------------------------------------------------------------- |
| Zoneless: `setTimeout(() => this.plain++)`                          | screen `0`, field `1`: the screen is stale                     |
| Zoneless, the same code in an `Eager` component                     | screen `0`: Eager alone does not help, nothing starts a render |
| Zoneless: `setTimeout(() => this.count.update(…))`                  | screen `1`                                                     |
| Zoneless: `setTimeout(() => { this.plain++; cdr.markForCheck(); })` | screen `1`                                                     |
| `ngZone.onStable.subscribe(…)` vs `afterNextRender(…)`, one render  | onStable fired `0` times · afterNextRender ran `1` time        |
| `NgZone.isInAngularZone()` · `ngZone.run(() => 'Naruto')`           | `false` · still returns `Naruto` (it just calls the function)  |
| `await appRef.whenStable()` after a signal timer                    | resolves, screen updated                                       |
| Zone.js app, `Eager` bell (the pre-v22 default): the same code      | screen `1`: Zone.js started change detection after the timer   |
| Zone.js app, OnPush bell: the same code                             | screen `0`: OnPush skipped it, Zone.js or not                  |

- **What breaks, and the fix:**
  - Plain fields changed in `setTimeout`, `Promise.then`, `subscribe()` without `AsyncPipe`, or a callback from third-party code (charts, maps) → make them signals, or call `markForCheck()`.
  - `ngZone.onStable` / `onMicrotaskEmpty` never fire → use `afterNextRender()` or `afterEveryRender()`.
  - `NgZone.isInAngularZone()` is always `false`; `ngZone.run()` and `runOutsideAngular()` still call the function but change nothing (safe to leave, then remove).
  - Tests that relied on `fakeAsync` with Zone.js → `await fixture.whenStable()`, or [[vitest|Vitest]] [[fake-timers|fake timers]].
- **Already safe:** template events (`(click)`), `AsyncPipe`, signals, `httpResource`/`resource`, and the router and forms all tell Angular themselves.
- **Do OnPush first.** An app whose components are all [[onpush|OnPush]] and use signals or `AsyncPipe` already follows the rules zoneless needs: the demo's OnPush bell was stale even with Zone.js, so code that works with OnPush works without Zone.js. The CLI's [[mcp|MCP server]] even has a read-only tool for this step: `onpush_zoneless_migration`.
- **The steps:** make components OnPush-safe → remove `provideZoneChangeDetection()` → remove `zone.js` from `polyfills` (and from the test polyfills) → run everything. `zone.js` is an optional peer of `@angular/core`, so the package can then go.
- **Since v21** `bootstrapApplication` is zoneless unless `provideZoneChangeDetection()` is passed, even when Zone.js is loaded on the page.

## Say it like this

"In a zoneless app Angular only re-renders when it's told: a signal the template reads, markForCheck, a template event or the async pipe. Zone.js used to re-render after every timer and promise, so the migration is finding code that changes plain fields from timers or callbacks and switching it to signals or markForCheck. Then I remove provideZoneChangeDetection and the polyfill. In the demo, a plain field changed in a setTimeout stayed at zero on screen in this zoneless app, but showed one in a Zone.js app."
