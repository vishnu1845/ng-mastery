import {
  Component,
  EnvironmentInjector,
  inject,
  NgZone,
  provideZoneChangeDetection,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { startZoneApp, wait, zoneLoaded } from '../_shared/zone-app';
import { ZoneAppHost } from '../_shared/zone-app-host';
import { LiveTimer } from './live-timer';
import { PromiseEager, TimerEager, TimerOnPush, TimerSignal } from './timer-counters';

type Timer = TimerEager | TimerOnPush | TimerSignal;

/** The bit of the Zone.js global this lesson reads. */
interface ZoneGlobal {
  Zone: { current: { name: string } };
}

/** What the screen shows, the field, and how many times the app ran change detection. */
function report(host: HTMLElement, field: number, ticksBefore: number, ticksAfter: number) {
  const screen = host.querySelector('.count')!.textContent;
  return `screen ${screen} · field ${field} · ticks ${ticksAfter - ticksBefore}`;
}

const value = (timer: Timer) => (typeof timer.count === 'number' ? timer.count : timer.count());

/** The same timer in this zoneless app and in a small Zone.js app, measured. */
@Component({
  imports: [CaseList, LiveTimer, ZoneAppHost],
  selector: 'app-zone-vs-zoneless-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './zone-vs-zoneless-demo.html',
})
export default class ZoneVsZonelessDemo {
  protected readonly liveTimer = LiveTimer;
  private readonly env = inject(EnvironmentInjector);
  private readonly ngZone = inject(NgZone);

  /** Zoneless: this site's app. The component joins it, so its scheduler is the one at work. */
  private zoneless(type: new () => Timer): Promise<string> {
    return measure(
      type,
      this.env,
      async (box) => {
        await wait(20);
        const before = box.instance.ticks;
        box.instance.start();
        await wait(50);
        return report(box.host, value(box.instance), before, box.instance.ticks);
      },
      { attach: true },
    );
  }

  /** Zone.js: a second app on the page, with provideZoneChangeDetection(). */
  private async withZone(type: new () => Timer): Promise<string> {
    const app = await startZoneApp(type);
    try {
      // like a click handler: the code runs inside the Angular zone
      app.zone.run(() => app.instance.start());
      const before = app.instance.ticks;
      await wait(50);
      return report(app.host, value(app.instance), before, app.instance.ticks);
    } finally {
      app.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'Before Zone.js is loaded: createApplication({ providers: [provideZoneChangeDetection()] })',
      run: async () => {
        if (zoneLoaded()) return 'Zone.js is already on this page: reload it to run this first';
        try {
          const appRef = await createApplication({ providers: [provideZoneChangeDetection()] });
          appRef.destroy();
          return 'no error';
        } catch (error) {
          return `threw ${(error as Error).message.slice(0, 6)}: the app needs Zone.js loaded first`;
        }
      },
    },
    {
      code: "This site's app (zoneless): typeof Zone, and NgZone.isInAngularZone() inside ngZone.run()",
      run: () =>
        `typeof Zone "${zoneLoaded() ? 'object' : 'undefined'}" · in the Angular zone: ${this.ngZone.run(() => NgZone.isInAngularZone())}`,
    },
    {
      code: 'Zoneless, Eager component: setTimeout(() => this.count++)',
      run: () => this.zoneless(TimerEager),
    },
    {
      code: 'Zoneless: setTimeout(() => this.count.update(n => n + 1)), a signal',
      run: () => this.zoneless(TimerSignal),
    },
    {
      code: 'Load Zone.js, start a Zone.js app, Eager component: setTimeout(() => this.count++)',
      run: () => this.withZone(TimerEager),
    },
    {
      code: 'Zone.js app, OnPush (the Angular 22 default): setTimeout(() => this.count++)',
      run: () => this.withZone(TimerOnPush),
    },
    {
      code: 'Zone.js app: is setTimeout patched? Zone.current.name outside and inside the Angular zone',
      run: async () => {
        const app = await startZoneApp(TimerEager);
        try {
          const name = () => (globalThis as unknown as ZoneGlobal).Zone.current.name;
          const patched = '__zone_symbol__OriginalDelegate' in setTimeout;
          return `setTimeout patched: ${patched} · outside "${name()}" · inside zone.run() "${app.zone.run(name)}", isInAngularZone ${app.zone.run(() => NgZone.isInAngularZone())}`;
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: 'Zone.js app, Eager: Promise.resolve().then(() => this.count++)',
      run: async () => {
        const app = await startZoneApp(PromiseEager);
        try {
          app.zone.run(() => app.instance.startThen());
          const before = app.instance.ticks;
          await wait(50);
          return report(app.host, app.instance.count, before, app.instance.ticks);
        } finally {
          app.destroy();
        }
      },
    },
    {
      code: 'Zone.js app, Eager: a native async function: await a timer, then this.count++',
      run: async () => {
        const app = await startZoneApp(PromiseEager);
        try {
          app.zone.run(() => app.instance.startAwait());
          const before = app.instance.ticks;
          await wait(50);
          return report(app.host, app.instance.count, before, app.instance.ticks);
        } finally {
          app.destroy();
        }
      },
    },
  ];
}
