## Definition

**[[core-web-vitals|Core Web Vitals]]** are the three numbers Google uses to judge how a page feels to real users. **LCP** (Largest Contentful Paint): when the biggest image or text block appears; good is **2.5 s or less**. **CLS** (Cumulative Layout Shift): how much content jumps around while you read; good is **0.1 or less**. **INP** (Interaction to Next Paint): how long the page takes to show a response after a click or key press; good is **200 ms or less**. The browser reports each one through `PerformanceObserver`.

## Example

```ts
// what the web-vitals library does inside, for CLS
new PerformanceObserver((list) => {
  for (const shift of list.getEntries() as LayoutShift[]) {
    if (!shift.hadRecentInput) cls += shift.value; // shifts right after a click don't count
  }
}).observe({ type: 'layout-shift', buffered: true });
```

## Key points

- **Measured in the demo:**

  | What                                                            | Result                                                      |
  | --------------------------------------------------------------- | ----------------------------------------------------------- |
  | A banner pushes text down right after your click (< 500 ms)     | 1 layout shift · `hadRecentInput: true` · **CLS adds 0**    |
  | The same banner 800 ms after the click                          | 1 layout shift · `hadRecentInput: false` · **CLS adds > 0** |
  | The same banner into a slot with `min-height: 80px`             | **0 layout shifts**                                         |
  | A click handler that blocks the main thread for 250 ms          | Event Timing duration **≥ 250 ms** (INP "good" is ≤ 200 ms) |
  | Paint first (`await` the next frame), then the same 250 ms      | duration **under 100 ms**                                   |
  | `observe({ type: 'largest-contentful-paint', buffered: true })` | an entry with a size in px², painted after page start       |

- **CLS:** reserve space for anything that arrives late: `width` and `height` on images, `min-height` for ads, banners and lists that load, skeletons for data. A shift within 500 ms of a user's click is expected, so it doesn't count.
- **INP:** keep event handlers short. Show the feedback first, then do the heavy part later (after the next paint, in a [[web-worker|web worker]], or in small pieces). A [[main-thread|main thread]] blocked for 250 ms means a 250 ms delay before anything changes on screen.
- **LCP:** server render the page ([[ssr|SSR]]), mark the hero image `priority` with [[ng-optimized-image|`NgOptimizedImage`]], keep the [[bundle|initial bundle]] small, and don't put the main content behind a request that starts late.
- **Field vs lab:** Lighthouse measures one load on your machine (lab). Google ranks on real users' numbers from Chrome (field data, at the 75th percentile). INP exists only in the field, because Lighthouse doesn't click.
- **Measure in your app** with the `web-vitals` [[npm|npm]] package (`onLCP`, `onCLS`, `onINP`) and send the numbers to your analytics.
- **FID** (First Input Delay) was replaced by INP in 2024.

## Say it like this

"Core Web Vitals are LCP, CLS and INP: when the main content appears, how much the layout jumps, and how fast the page answers a click. Good is under two and a half seconds, under zero point one, and under two hundred milliseconds. In my demo a banner that arrived late pushed the text and added to CLS, a reserved slot gave zero shifts, and a click handler that blocked for 250 milliseconds gave an INP entry over 250. Painting first, then working, brought it under 100."
