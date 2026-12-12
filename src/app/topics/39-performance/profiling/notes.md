## Definition

**Profiling** means measuring where the time goes before you change any code. For Angular apps there are three tools. **Angular DevTools** (a browser extension) has a profiler that shows each [[change-detection|change detection]] pass and the time of every [[component|component]] in it. The **Chrome DevTools Performance panel** records everything the browser does, and **`enableProfiling()`** (from `@angular/core`, development builds only) adds an Angular track to it. The old **`ng.profiler.timeChangeDetection()`** still exists, but in a zoneless app it times passes that check nothing.

## Example

```ts
// main.ts: Angular's own track in the Chrome DevTools Performance panel (ng serve only)
import { enableProfiling } from '@angular/core';
const stopProfiling = enableProfiling();

// any component: time your own code, it shows in the "Timings" track
performance.mark('sort-start');
tasks.sort(byOwner);
performance.measure('sort tasks', 'sort-start');
```

## Key points

- **Measured in the demo** (20 rows, each calls a `score()` method that takes 1 ms):

  | What                                                    | Result                                                                         |
  | ------------------------------------------------------- | ------------------------------------------------------------------------------ |
  | `appRef.tick()` while nothing is marked dirty           | **0 calls**: a zoneless tick checks only views marked dirty                    |
  | `list.markForCheck()`, then `appRef.tick()`             | **20 calls**, one per row                                                      |
  | Time that pass                                          | **≥ 20 ms**                                                                    |
  | The same pass, rows scored once with `computed()`       | **under 1 ms** · 0 scores computed again                                       |
  | `ng.profiler.timeChangeDetection()` on the slow list    | ≥ 5 passes · **under 1 ms per pass**: nothing was dirty, nothing checked       |
  | `enableProfiling()` + a checked pass, development build | entries on the "🅰️ Angular" track, including `TaskList` and "Change detection" |
  | The same, production build                              | **0 marks**: `enableProfiling()` does nothing in production                    |
  | `performance.measure('sort 10,000 tasks', start)`       | a `measure` entry with a duration in ms                                        |

- **Measure first, then fix.** The profiler tells you which component is slow and why: a long change detection pass, many passes, or one slow event handler.
- **Angular DevTools profiler:** record, click around, stop. Each bar is one change detection pass. Click a bar to see the time per component and what started it.
- **`enableProfiling()`** sends Angular's own events (bootstrap, change detection, each component, [[lifecycle-hook|lifecycle hooks]], [[defer-block|`@defer`]] blocks) to the Performance panel as a "🅰️ Angular" track, next to the browser's own work. It returns a function that stops it.
- **`ng.profiler.timeChangeDetection()`** (from `enableDebugTools(componentRef)` in `@angular/platform-browser`) is from the [[zone-js|Zone.js]] era: it calls `appRef.tick()` for at least 500 ms and logs `ms per check`. In a [[zoneless|zoneless app]] a [[tick|tick]] checks only dirty views, so it measured under 1 ms for a list that takes 20 ms when it really renders. Use the DevTools profilers instead.
- **Lighthouse** (in Chrome DevTools) scores the page load: [[core-web-vitals|Core Web Vitals]], [[bundle|bundle]] size, images. Profile what the user does; use Lighthouse for how the page loads.
- **Always profile a production build** (`ng build`, then serve `dist/`). Development builds are not minified and run extra checks, so their times are not real.

## Say it like this

"I don't guess, I profile. Angular DevTools shows every change detection pass and the time of each component, and enableProfiling adds an Angular track to Chrome's Performance panel in development builds. In my demo twenty rows each called a one millisecond method, so a pass that checked the list took over twenty milliseconds, and with computed under one. The old ng profiler measured under one millisecond, because a zoneless tick skips views that nothing marked dirty. In production enableProfiling did nothing."
