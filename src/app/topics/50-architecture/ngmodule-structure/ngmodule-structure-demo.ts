import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  signal,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { fileEnding, loadSchematics, names } from '../_shared/schematics';
import { CoreModule, OrderClock, ToastModule } from './core.module';
import { resetCounters, SharedModule, VisitCounter } from './shared.module';

// PROBES

/** A standalone component can import an NgModule and use what it exports. */
@Component({
  selector: 'app-module-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SharedModule],
  template: `
    <app-price-tag dish="Miso ramen" [price]="980" />
    <app-price-tag dish="Gyoza" [price]="450" />
  `,
})
export class ModuleMenu {}

// MEASURING

let loads = 0;
let rootCounter = 0;

/** An app like before v14: core, shared and toast modules in the root, orders lazy. */
interface Screen {
  tags: string;
  info: string;
}

function shopApp<T>(experiment: (go: (url: string) => Promise<Screen>) => Promise<T>): Promise<T> {
  loads = 0;
  resetCounters();
  return inSandbox(
    [
      { path: '', children: [] },
      {
        path: 'orders',
        loadChildren: () => {
          loads++;
          return import('./orders.module').then((m) => m.OrdersModule);
        },
      },
    ],
    (box) =>
      experiment(async (url) => {
        await box.go(url);
        const text = (selector: string) =>
          [...box.host.querySelectorAll(selector)]
            .map((element) => element.textContent)
            .join(' · ');
        return { tags: text('.tag') || 'nothing', info: text('.info') };
      }),
    {
      providers: [
        importProvidersFrom(CoreModule, SharedModule, ToastModule.forRoot({ position: 'bottom' })),
        provideAppInitializer(() => void (rootCounter = inject(VisitCounter).id)),
      ],
    },
  );
}

@Component({
  selector: 'app-ngmodule-structure-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, ModuleMenu],
  templateUrl: './ngmodule-structure-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class NgmoduleStructureDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly feature = signal('');

  /** The live button: loads the orders module in a small app and shows what it rendered. */
  protected async openOrders(): Promise<void> {
    this.feature.set('loading…');
    const screen = await shopApp((go) => go('/orders'));
    this.feature.set(`${screen.tags} · ${screen.info}`);
  }

  protected readonly cases: Case[] = [
    {
      code: "loadChildren: () => import('./orders.module').then((m) => m.OrdersModule)",
      run: () =>
        shopApp(async (go) => {
          const home = await go('/');
          const before = loads;
          const orders = await go('/orders');
          await go('/');
          await go('/orders');
          return `on /: loaded ${before} time(s), shows ${home.tags} · on /orders: ${orders.tags} · after leaving and coming back: loaded ${loads} time(s)`;
        }),
    },
    {
      code: 'SharedModule has providers: [VisitCounter]; the root and the lazy OrdersModule both import it',
      run: () =>
        shopApp(async (go) => {
          const screen = await go('/orders');
          return `root: counter #${rootCounter} · inside OrdersModule: ${screen.info.match(/counter #\d+/)![0]}`;
        }),
    },
    {
      code: "ToastModule.forRoot({ position: 'bottom' }) in the root, forChild() in OrdersModule",
      run: () =>
        shopApp(async (go) => {
          const screen = await go('/orders');
          return `OrdersModule sees: ${screen.info.split(' · ')[1]}`;
        }),
    },
    {
      code: 'importProvidersFrom(CoreModule) in the root, then again in a child injector',
      run: () => {
        const root = createEnvironmentInjector([importProvidersFrom(CoreModule)], this.env);
        try {
          const first = root.get(OrderClock).opened;
          try {
            createEnvironmentInjector([importProvidersFrom(CoreModule)], root).destroy();
            return `first: "${first}" · second: no error`;
          } catch (error) {
            return `first: "${first}" · second: ${(error as Error).message}`;
          }
        } finally {
          root.destroy();
        }
      },
    },
    {
      code: 'A standalone component with imports: [SharedModule]',
      run: () =>
        measure(ModuleMenu, this.env, ({ host }) =>
          [...host.querySelectorAll('.tag')].map((tag) => tag.textContent).join(' · '),
        ),
    },
    {
      code: 'ng g module orders --routing, then ng g component orders/order-list --standalone=false --module=orders',
      run: async () => {
        const { commands } = await loadSchematics();
        const module = fileEnding(commands['module-component'], 'orders-module.ts');
        const declarations = module.match(/declarations: \[([\s\S]*?)\]/)![1].trim();
        const imports = module
          .match(/imports: \[([\s\S]*?)\]/)![1]
          .replace(/\s+/g, ' ')
          .trim();
        const list = fileEnding(commands['module-component'], 'order-list.ts');
        return `files: ${names(commands['module']).join(', ')} · OrdersModule declarations: [${declarations}], imports: [${imports}] · order-list.ts writes standalone: false: ${list.includes('standalone: false')}`;
      },
    },
  ];
}
