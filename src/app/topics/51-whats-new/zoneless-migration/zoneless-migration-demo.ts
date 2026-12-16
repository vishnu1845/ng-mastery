import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  inject,
  Injector,
  NgZone,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { startZoneApp, wait, zoneLoaded } from '../../36-change-detection/_shared/zone-app';
import { loadWhatsNew, status } from '../_shared/whatsnew';
import { OrderBell } from './order-bell';

/** What the bell shows after one of its methods ran and the timer fired. */
const screen = (host: HTMLElement) =>
  `screen: plain ${host.querySelector('[data-testid=plain]')!.textContent} · signal ${host.querySelector('[data-testid=signal]')!.textContent}`;

/** The bell as a component written before v22: Eager, re-checked on every change detection run. */
@Component({
  selector: 'app-old-order-bell',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the old default, compared on purpose
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p>
    Plain field: <strong data-testid="plain">{{ plain }}</strong> · signal:
    <strong data-testid="signal">{{ count() }}</strong>
  </p>`,
})
class OldOrderBell extends OrderBell {}

@Component({
  selector: 'app-zoneless-migration-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderBell],
  templateUrl: './zoneless-migration-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ZonelessMigrationDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly ngZone = inject(NgZone);
  private readonly appRef = inject(ApplicationRef);

  /** Mounts a bell in this zoneless app, calls one method, waits for its timer. */
  private bell(
    method: 'plainLater' | 'signalLater' | 'markLater',
    type: typeof OrderBell = OrderBell,
  ): Promise<string> {
    return measure(
      type,
      this.env,
      async (box) => {
        box.instance[method]();
        await wait(50);
        return `${screen(box.host)} · field ${box.instance.plain}`;
      },
      { attach: true },
    );
  }

  /** A second app on the page with Zone.js: the timer is started inside its zone. */
  private async inZoneApp(type: typeof OrderBell): Promise<string> {
    const app = await startZoneApp(type);
    try {
      app.zone.run(() => app.instance.plainLater());
      await wait(50);
      return `${screen(app.host)} · field ${app.instance.plain} · Zone.js loaded: ${zoneLoaded()}`;
    } finally {
      app.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: 'Old code in this zoneless app: setTimeout(() => this.plain++)',
      run: () => this.bell('plainLater'),
    },
    {
      code: 'Old code, and the component made Eager (the pre-v22 default) in this zoneless app',
      run: () => this.bell('plainLater', OldOrderBell),
    },
    {
      code: 'Fix 1: setTimeout(() => this.count.update((n) => n + 1))',
      run: () => this.bell('signalLater'),
    },
    {
      code: 'Fix 2: setTimeout(() => { this.plain++; this.cdr.markForCheck(); })',
      run: () => this.bell('markLater'),
    },
    {
      code: 'Old code: ngZone.onStable.subscribe(…) vs afterNextRender(…), then one render',
      run: async () => {
        let stable = 0;
        let rendered = 0;
        const subscription = this.ngZone.onStable.subscribe(() => stable++);
        afterNextRender(() => rendered++, { injector: this.injector });
        const trigger = signal(0);
        trigger.set(1);
        this.appRef.tick();
        await wait(20);
        subscription.unsubscribe();
        return `onStable fired ${stable} times · afterNextRender ran ${rendered} time`;
      },
    },
    {
      code: 'Old code: NgZone.isInAngularZone() and ngZone.run(() => "Naruto")',
      run: () =>
        `isInAngularZone ${NgZone.isInAngularZone()} · run() still calls the function: ${this.ngZone.run(() => 'Naruto')}`,
    },
    {
      code: 'Waiting for the app to settle: await appRef.whenStable() after a signal timer',
      run: () =>
        measure(
          OrderBell,
          this.env,
          async (box) => {
            box.instance.signalLater();
            await wait(20);
            await this.appRef.whenStable();
            return `whenStable resolved · ${screen(box.host)}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'The tools: provideZonelessChangeDetection docs, and ng mcp',
      run: async () => {
        const facts = await loadWhatsNew();
        const key = Object.keys(facts.api).find((name) =>
          name.endsWith(':provideZonelessChangeDetection'),
        )!;
        const tool = facts.mcp.tools.find((entry) => entry.name === 'onpush_zoneless_migration');
        return `provideZonelessChangeDetection: ${status(facts.api[key])} · ng mcp tool onpush_zoneless_migration: ${tool ? `yes, read-only ${tool.readOnly}` : 'no'} · zone.js optional peer of core: ${facts.versions.corePeersOptional.includes('zone.js')}`;
      },
    },
    {
      code: 'Why the old code worked: the Eager bell in a Zone.js app (provideZoneChangeDetection)',
      run: () => this.inZoneApp(OldOrderBell),
    },
    {
      code: 'The same old code in the Zone.js app, but the bell is OnPush',
      run: () => this.inZoneApp(OrderBell),
    },
  ];
}
