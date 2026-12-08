import { Component, inject, NgZone } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { startZoneApp, wait } from '../_shared/zone-app';
import { ZoneAppHost } from '../_shared/zone-app-host';
import { MouseTracker, NestedClicks } from './mouse-tracker';

/** "1 time", "20 times". */
const times = (count: number) => `${count} ${count === 1 ? 'time' : 'times'}`;

/** Moves the mouse 20 times over an element. */
function move(target: HTMLElement, times = 20): void {
  for (let i = 0; i < times; i++) {
    target.dispatchEvent(new MouseEvent('mousemove', { clientX: i, clientY: i }));
  }
}

/**
 * Starts the tracker in a Zone.js app with a fresh target. `setup` runs inside the zone
 * (like code in a click handler), then the ticks are counted while `act` runs.
 */
async function trackerTicks(
  setup: (tracker: MouseTracker, target: HTMLElement) => void,
  act: (target: HTMLElement) => void = move,
): Promise<string> {
  const app = await startZoneApp(MouseTracker);
  const target = document.createElement('div');
  app.host.append(target);
  try {
    app.zone.run(() => setup(app.instance, target));
    await wait(20);
    const before = app.instance.ticks;
    act(target);
    await wait(80);
    return `change detection ran ${times(app.instance.ticks - before)}`;
  } finally {
    app.destroy();
  }
}

/** Zone.js runs change detection after every event and timer; runOutsideAngular() opts out. */
@Component({
  imports: [CaseList, ZoneAppHost],
  selector: 'app-run-outside-angular-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './run-outside-angular-demo.html',
})
export default class RunOutsideAngularDemo {
  protected readonly tracker = MouseTracker;
  private readonly ngZone = inject(NgZone);

  /** One click on a button whose component also listens for clicks. */
  private async clickTicks(eventCoalescing: boolean): Promise<string> {
    const app = await startZoneApp(NestedClicks, { eventCoalescing });
    try {
      await wait(20);
      const before = app.instance.ticks;
      app.host.querySelector('button')!.click();
      await wait(50);
      const { inner, outer } = app.instance;
      return `handlers ran: button ${inner}, host ${outer} · change detection ran ${times(app.instance.ticks - before)}`;
    } finally {
      app.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'Zone.js app: addEventListener("mousemove") inside the zone, 20 moves',
      run: () => trackerTicks((tracker, target) => tracker.listen(false, target)),
    },
    {
      code: 'zone.runOutsideAngular(() => addEventListener("mousemove")), 20 moves',
      run: () => trackerTicks((tracker, target) => tracker.listen(true, target)),
    },
    {
      code: 'Outside the zone, zone.run() on every 10th move, 20 moves',
      run: () => trackerTicks((tracker, target) => tracker.listenOutsideThenRun(target, 10)),
    },
    {
      code: 'Outside the zone, every move sets a signal the template reads: 20 moves',
      run: () => trackerTicks((tracker, target) => tracker.listenOutsideWithSignal(target)),
    },
    {
      code: 'A click handler starts a setInterval that fires 5 times',
      run: () =>
        trackerTicks(
          (tracker, target) => target.addEventListener('click', () => tracker.interval(false)),
          (target) => target.click(),
        ),
    },
    {
      code: 'The same click, but the handler starts it in zone.runOutsideAngular()',
      run: () =>
        trackerTicks(
          (tracker, target) => target.addEventListener('click', () => tracker.interval(true)),
          (target) => target.click(),
        ),
    },
    {
      code: 'One click, two (click) handlers (button and host): provideZoneChangeDetection()',
      run: () => this.clickTicks(false),
    },
    {
      code: 'The same click with provideZoneChangeDetection({ eventCoalescing: true })',
      run: () => this.clickTicks(true),
    },
    {
      code: 'Zone.js app: NgZone.isInAngularZone() inside an afterNextRender() callback',
      run: async () => {
        const app = await startZoneApp(MouseTracker);
        try {
          return `${app.instance.renderedInZone}: Angular runs render callbacks outside the zone`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: "This site's app (zoneless): ngZone.runOutsideAngular(() => NgZone.isInAngularZone())",
      run: () =>
        `${this.ngZone.runOutsideAngular(() => NgZone.isInAngularZone())}: with no Zone.js, NgZone is a stand-in that just calls the function`,
    },
  ];
}
