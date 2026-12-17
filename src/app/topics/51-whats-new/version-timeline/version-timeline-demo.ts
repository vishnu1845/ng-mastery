import {
  ChangeDetectionStrategy,
  Component,
  computed,
  EnvironmentInjector,
  inject,
  NgZone,
  reflectComponentType,
  signal,
  VERSION,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { zoneLoaded } from '../../36-change-detection/_shared/zone-app';
import { loadWhatsNew, status } from '../_shared/whatsnew';
import { VersionTimeline } from './version-timeline';

// ONE SMALL COMPONENT PER FEATURE

/** v17: built-in control flow (a signal list: with no changeDetection line this is OnPush). */
@Component({
  selector: 'app-v17-menu',
  template: `@for (dish of dishes(); track dish) {
      <li>{{ dish }}</li>
    } @empty {
      <li>Sold out</li>
    }`,
})
class V17Menu {
  readonly dishes = signal(['Miso ramen', 'Gyoza']);
}

/** v18: @let declares a template variable. */
@Component({
  selector: 'app-v18-bill',
  template: `@let total = price * bowls;
    <p>{{ bowls }} bowls = {{ total }} yen</p>`,
})
class V18Bill {
  price = 980;
  bowls = 3;
}

/** v19: no `standalone` flag at all. */
@Component({ selector: 'app-v19-badge', template: 'Naruto' })
class V19Badge {}

/** v22: no `changeDetection` line, so the new default. */
@Component({ selector: 'app-v22-plain', template: '{{ bowls }}' })
class V22Plain {
  bowls = 1;
}

/** v22: the old default, written out. */
@Component({
  selector: 'app-v22-eager',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- the lesson compares it
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ bowls }}',
})
class V22Eager {
  bowls = 1;
}

/** Sets a plain field, refreshes the parent view only, and reads the screen. */
const refreshParent = (type: typeof V22Plain | typeof V22Eager, env: EnvironmentInjector) =>
  measure(type, env, (box) => {
    box.instance.bowls = 2;
    box.ref.changeDetectorRef.detectChanges();
    return box.host.textContent!.trim();
  });

@Component({
  selector: 'app-version-timeline-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, VersionTimeline],
  templateUrl: './version-timeline-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class VersionTimelineDemo {
  private readonly env = inject(EnvironmentInjector);

  /** "effect: stable since 20.0 · …" for some symbols. */
  private async tags(...names: string[]): Promise<string> {
    const { api } = await loadWhatsNew();
    return names
      .map((name) => {
        const key = Object.keys(api).find((entry) => entry.endsWith(`:${name}`))!;
        return `${name}: ${status(api[key])}`;
      })
      .join(' · ');
  }

  protected readonly cases: Case[] = [
    {
      code: 'VERSION.full, and the CLI in package.json',
      run: async () => `Angular ${VERSION.full} · CLI ${(await loadWhatsNew()).versions.cli}`,
    },
    {
      code: 'v16: const n = signal(2); const double = computed(() => n() * 2); n.set(5); double()',
      run: () => {
        const n = signal(2);
        const double = computed(() => n() * 2);
        n.set(5);
        return `${double()}`;
      },
    },
    {
      code: 'v17: @for (dish of dishes; track dish) … @empty, with 2 dishes and then none',
      run: () =>
        measure(V17Menu, this.env, (box) => {
          const items = () => [...box.host.querySelectorAll('li')].map((li) => li.textContent);
          const full = items().join(', ');
          box.instance.dishes.set([]);
          box.ref.changeDetectorRef.detectChanges();
          return `${full} → ${items().join(', ')}`;
        }),
    },
    {
      code: 'v18: @let total = price * bowls; (980 yen, 3 bowls)',
      run: () => measure(V18Bill, this.env, (box) => box.host.textContent!.trim()),
    },
    {
      code: 'v19: reflectComponentType(V19Badge).isStandalone, with no standalone flag written',
      run: () => `${reflectComponentType(V19Badge)!.isStandalone}`,
    },
    {
      code: 'v19 and v20: the status tags in the installed type definitions',
      run: () =>
        this.tags('output', 'model', 'viewChild', 'takeUntilDestroyed', 'effect', 'linkedSignal'),
    },
    {
      code: 'v20: what the docs of the old structural directives say',
      run: () => this.tags('NgIf', 'NgForOf', 'NgSwitch'),
    },
    {
      code: 'v20.2 and v21: provideZonelessChangeDetection, and is this app running Zone.js?',
      run: async () => {
        if (zoneLoaded()) return 'Zone.js was loaded by a demo on this page: reload it first';
        const zone = await this.tags('provideZonelessChangeDetection');
        return `${zone} · Zone.js on this page: no · NgZone.isInAngularZone(): ${NgZone.isInAngularZone()}`;
      },
    },
    {
      code: 'v22: bowls = 2, then refresh the parent view only (no changeDetection line vs Eager)',
      run: async () =>
        `no line: screen ${await refreshParent(V22Plain, this.env)} · Eager: screen ${await refreshParent(V22Eager, this.env)}`,
    },
    {
      code: 'v22: ChangeDetectionStrategy values',
      run: () =>
        `OnPush ${ChangeDetectionStrategy.OnPush}, Eager ${ChangeDetectionStrategy.Eager}, Default ${ChangeDetectionStrategy.Default} (Default === Eager: ${ChangeDetectionStrategy.Default === ChangeDetectionStrategy.Eager})`,
    },
    {
      code: 'v22: stable in the docs now',
      run: () => this.tags('resource', 'rxResource', 'httpResource', 'form'),
    },
    {
      code: 'v22: withIncrementalHydration()',
      run: () => this.tags('withIncrementalHydration'),
    },
    {
      code: 'v22.3: the router features of this minor',
      run: () => this.tags('withViewTransitions', 'withErrorBoundaries'),
    },
  ];
}
