## Definition

**[[zone-js|Zone.js]]** is a [[library|library]] that patches the browser's async APIs (`setTimeout`, events, promises, XHR). Angular apps before v21 loaded it, and Angular ran [[change-detection|change detection]] **after every async task** in its zone, without being told. **[[zoneless|Zoneless]]** (the default since v21) drops Zone.js: Angular runs change detection only when it is notified, by a [[signal|signal]], a [[template|template]] event, the async [[pipe|pipe]] or `markForCheck()`. Smaller [[bundle|bundle]], fewer wasted checks, clearer stack traces, but a plain field changed by a timer no longer updates the screen.

## Example

```ts
// ZONE.JS: angular.json "polyfills": ["zone.js"], and in main.ts
bootstrapApplication(App, { providers: [provideZoneChangeDetection({ eventCoalescing: true })] });

// ZONELESS (v21+): nothing to add, it is the default
bootstrapApplication(App, { providers: [] });

// The same timer, in both
setTimeout(() => this.count++, 0); // Zone.js: screen updates · zoneless: it does not
setTimeout(() => this.count.update((n) => n + 1), 0); // both: screen updates
```

## Key points

- **Measured in the demo.** The site is zoneless; the Zone.js cases start a second, tiny app with `provideZoneChangeDetection()` after loading Zone.js:

  | What                                                                     | Result                                                               |
  | ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
  | `provideZoneChangeDetection()` with no Zone.js on the page               | throws NG0908                                                        |
  | This app: `typeof Zone`, `NgZone.isInAngularZone()` in `ngZone.run()`    | "undefined", **false**: `NgZone` is a stand-in                       |
  | Zoneless, Eager: `setTimeout(() => this.count++)`                        | field 1, screen **0**, 0 ticks                                       |
  | Zoneless: the timer sets a signal                                        | screen 1, 1 tick                                                     |
  | Zone.js, Eager: `setTimeout(() => this.count++)`                         | screen **1**, 1 tick: Zone.js saw the timer                          |
  | Zone.js, **OnPush** (the v22 default): the same timer                    | 1 tick, but screen **0**: Angular checked, OnPush skipped the view   |
  | Zone.js: what changed on the page                                        | `setTimeout` patched; `Zone.current.name` "<root>", inside "angular" |
  | Zone.js, Eager: `Promise.resolve().then(() => this.count++)`             | screen 1, 1 tick                                                     |
  | Zone.js, Eager: native `async` function, `await` a timer, then `count++` | 1 tick **before** the change: screen **0**                           |

- **Zone.js only tells Angular _when_ to check; [[onpush|OnPush]] still decides _what_.** With OnPush as the v22 default, even a Zone.js app needs signals or `markForCheck()` for plain fields.
- **Native `async`/`await` escapes Zone.js.** It cannot patch the `await` keyword. When `zone.js` is in `polyfills`, the CLI compiles `async` functions to an older form Zone.js can follow; this site loads Zone.js only for the demo, so its `async` code stays native.
- **Migrating to zoneless:** remove `zone.js` from `polyfills` (build and test) and `provideZoneChangeDetection()`; move state that timers, promises or third-party callbacks change into signals (or call `markForCheck()`); replace `NgZone.onStable`/`onMicrotaskEmpty` with `afterNextRender()`. `ngZone.run()` and `runOutsideAngular()` still work, they just call the function.
- **Zone.js is also the reason for [[ng-zone|`runOutsideAngular()`]]** (next lesson): every `mousemove` or `scroll` event was a change detection run.

## Say it like this

"Zone.js patches timers, events and promises, so in older Angular apps change detection ran after every async task without being told. Zoneless, the default since Angular 21, drops it: Angular checks only when a signal, a template event, the async pipe or markForCheck tells it. In my demo a timer that changed a plain field updated the screen with Zone.js but not zoneless. Even with Zone.js, an OnPush component stayed old, and a native async function changed the field after the check had already run."
