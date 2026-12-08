import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  NgZone,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';

/** Follows the mouse over a pad. Every mousemove is an event Zone.js sees. */
@Component({
  selector: 'app-mouse-tracker',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Zone.js apps used Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div #pad class="pad" data-testid="pad">Move the mouse here</div>
    <dl class="readout">
      <dt>position</dt>
      <dd #position data-testid="position">–</dd>
      <dt>change detection runs</dt>
      <dd #ticksOut data-testid="ticks">0</dd>
      <dt>signal set outside</dt>
      <dd data-testid="edge-hits">{{ edgeHits() }}</dd>
    </dl>
    <label class="toggle">
      <input type="checkbox" [checked]="outside" (change)="setOutside(!outside)" />
      Listen outside Angular (runOutsideAngular)
    </label>
  `,
  styleUrl: './mouse-tracker.scss',
})
export class MouseTracker implements OnDestroy {
  private readonly zone = inject(NgZone);
  private readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');
  private readonly position = viewChild.required<ElementRef<HTMLElement>>('position');
  private readonly ticksOut = viewChild.required<ElementRef<HTMLElement>>('ticksOut');

  outside = false;
  /** Change detection runs of the whole app. */
  ticks = 0;
  /** Written from outside the zone: a signal still tells Angular. */
  readonly edgeHits = signal(0);
  /** Was the afterNextRender() callback inside the Angular zone? */
  renderedInZone: boolean | undefined;
  private stop = (): void => undefined;

  constructor() {
    // written straight to the DOM: a binding changed after the check would be NG0100
    afterEveryRender(() => (this.ticksOut().nativeElement.textContent = String(++this.ticks)));
    afterNextRender(() => {
      this.renderedInZone = NgZone.isInAngularZone();
      this.listen(this.outside);
    });
  }

  // THE HANDLER: writes the DOM itself, so it needs no change detection
  private readonly onMove = (event: MouseEvent): void => {
    this.position().nativeElement.textContent = `${event.offsetX}, ${event.offsetY}`;
  };

  /** Listens inside the zone (every move runs change detection) or outside it. */
  listen(outside: boolean, target: HTMLElement = this.pad().nativeElement): void {
    this.stop();
    const add = () => target.addEventListener('mousemove', this.onMove);
    if (outside) {
      this.zone.runOutsideAngular(add);
    } else {
      this.zone.run(add); // after-render callbacks run outside the zone, so step in explicitly
    }
    this.stop = () => target.removeEventListener('mousemove', this.onMove);
  }

  /** Outside the zone, but one moment needs the screen: zone.run() brings it back. */
  listenOutsideThenRun(target: HTMLElement, every: number): void {
    let moves = 0;
    this.zone.runOutsideAngular(() =>
      target.addEventListener('mousemove', () => {
        if (++moves % every === 0) this.zone.run(() => this.ticks);
      }),
    );
  }

  /** Outside the zone, sets a signal: is the screen still updated? */
  listenOutsideWithSignal(target: HTMLElement): void {
    this.zone.runOutsideAngular(() =>
      target.addEventListener('mousemove', () => this.edgeHits.update((hits) => hits + 1)),
    );
  }

  /** A timer that fires 5 times, inside or outside the zone. */
  interval(outside: boolean): void {
    const start = () => {
      let runs = 0;
      const id = setInterval(() => {
        if (++runs === 5) clearInterval(id);
      }, 5);
    };
    if (outside) {
      this.zone.runOutsideAngular(start);
    } else {
      start();
    }
  }

  protected setOutside(outside: boolean): void {
    this.outside = outside;
    this.listen(outside);
  }

  ngOnDestroy(): void {
    this.stop();
  }
}

/** A button inside a component that also listens for clicks: one click, two handlers. */
@Component({
  selector: 'app-nested-clicks',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Zone.js apps used Eager
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { '(click)': 'outer = outer + 1' },
  template: '<button type="button" (click)="inner = inner + 1">Click</button>',
})
export class NestedClicks {
  inner = 0;
  outer = 0;
  ticks = 0;

  constructor() {
    afterEveryRender(() => this.ticks++);
  }
}
