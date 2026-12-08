## Definition

In a [[zone-js|Zone.js]] app, every event and timer that runs inside the Angular zone ends with a [[change-detection|change detection]] run. **`NgZone.runOutsideAngular(fn)`** runs `fn` outside that zone, so the listeners and timers it creates **never start change detection**. When one moment does need the screen, **`zone.run(fn)`** steps back in. It is the standard fix for high-frequency events (`scroll`, `mousemove`, `resize`), animation loops, polling and third-party libraries in apps that still use Zone.js.

## Example

```ts
@Component({
  template: `<div #pad>…</div>
    <span #position></span>`,
})
export class MouseTracker {
  private readonly zone = inject(NgZone);
  private readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');
  private readonly position = viewChild.required<ElementRef<HTMLElement>>('position');

  constructor() {
    afterNextRender(() =>
      this.zone.runOutsideAngular(() =>
        this.pad().nativeElement.addEventListener('mousemove', (event) => {
          // write the DOM yourself: no change detection needed
          this.position().nativeElement.textContent = `${event.offsetX}, ${event.offsetY}`;
          if (event.offsetX > 300) this.zone.run(() => (this.nearEdge = true)); // one check
        }),
      ),
    );
  }
}
```

## Key points

- **Measured in the demo** (a Zone.js app; "ran N times" = change detection runs):

  | What                                                                   | Result                                               |
  | ---------------------------------------------------------------------- | ---------------------------------------------------- |
  | `addEventListener('mousemove')` inside the zone, 20 moves              | ran **20** times                                     |
  | The same listener added in `runOutsideAngular()`, 20 moves             | ran **0** times                                      |
  | Outside, with `zone.run()` on every 10th move                          | ran 2 times                                          |
  | Outside, every move sets a signal the template reads                   | ran **1** time: signals still schedule, and batch    |
  | A click handler starts a `setInterval` that fires 5 times              | ran 6 times (the click + 5 timer runs)               |
  | The handler starts the interval in `runOutsideAngular()`               | ran 1 time (the click only)                          |
  | One click, two `(click)` handlers (button and its component's host)    | ran 2 times                                          |
  | The same with `provideZoneChangeDetection({ eventCoalescing: true })`  | ran **1** time                                       |
  | `NgZone.isInAngularZone()` inside an `afterNextRender()` callback      | false: render callbacks already run outside the zone |
  | This zoneless app: `runOutsideAngular(() => NgZone.isInAngularZone())` | false: without Zone.js it just calls the function    |

- **Outside the zone, the screen does not update by itself.** Write the [[dom|DOM]] directly (as above), set a [[signal|signal]] (it schedules change detection even outside the zone), or wrap the moment in `zone.run()`.
- **`afterNextRender()` callbacks run outside the zone already**, so a listener added there costs nothing. To add one that _should_ start change detection, wrap it in `zone.run()`.
- **Where it matters most:** scroll and resize listeners, `requestAnimationFrame` loops, `setInterval` polling, WebSocket messages, chart or map libraries that fire many internal events.
- **`eventCoalescing: true`** (the CLI put it in the config of new apps before v21) merges the checks that one event's handlers would start into one.
- **[[zoneless|Zoneless]] apps do not need it:** a listener that changes no signal schedules nothing. The [[ng-zone|`NgZone`]] calls stay harmless, which helps when migrating.

## Say it like this

"In a Zone.js app, every event and timer inside the Angular zone ends with change detection, so a mousemove or scroll listener can run it dozens of times a second. runOutsideAngular runs code outside the zone, so its listeners and timers never trigger it, and zone.run steps back in for the moment that matters. In my demo twenty mouse moves gave twenty runs inside the zone and zero outside. Signals still scheduled one run. In a zoneless app it is just a plain function call."
