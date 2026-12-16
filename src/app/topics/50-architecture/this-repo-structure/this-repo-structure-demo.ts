import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  Service,
  isDevMode,
} from '@angular/core';
import { Route, Router } from '@angular/router';
import { ThemeStore } from '@core/theme/theme-store';
import { TOPICS } from '@topics/topic-registry';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inSandbox } from '../../28-routing-basics/_shared/sandbox';
import { AppMap } from './app-map';

// PROBES: a tiny shop with two feature routes

let carts = 0;

/** Each injector that provides it makes its own cart. */
@Service({ autoProvided: false })
class Cart {
  readonly id = ++carts;
}

/** Only the orders feature provides this one. */
@Service({ autoProvided: false })
class OrdersApi {}

@Component({ selector: 'app-orders-page', template: 'cart #{{ cart.id }}' })
class OrdersPage {
  readonly cart = inject(Cart);
}

@Component({ selector: 'app-menu-page', template: 'cart #{{ cart.id }}' })
class MenuPage {
  readonly cart = inject(Cart);
}

@Component({ selector: 'app-menu-peek', template: 'peek' })
class MenuPeek {
  readonly api = inject(OrdersApi);
}

let kitchens = 0;

/** A root service that only a lazy feature uses. */
@Service()
class Kitchen {
  constructor() {
    kitchens++;
  }
}

@Component({ selector: 'app-kitchen-page', template: 'kitchen' })
class KitchenPage {
  readonly kitchen = inject(Kitchen);
}

// MEASURING

/** Production builds keep only the error code; development builds add the message. */
const build = isDevMode() ? 'development build' : 'production build';

/** The .js files the page has downloaded so far. */
const scripts = () =>
  performance
    .getEntriesByType('resource')
    .filter((entry) =>
      /\.m?js(\?|$)/.test(new URL(entry.name).pathname + new URL(entry.name).search),
    )
    .map((entry) => entry.name);

@Component({
  selector: 'app-this-repo-structure-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, AppMap],
  templateUrl: './this-repo-structure-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ThisRepoStructureDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly router = inject(Router);

  protected readonly cases: Case[] = [
    {
      code: "router.config: this app's routes inside the shell",
      run: () => {
        const children: Route[] = this.router.config[0].children ?? [];
        const pages = children.filter((route) => route.loadComponent && !route.loadChildren);
        const topics = children.filter((route) => route.loadChildren);
        const eager = children.filter((route) => route.component);
        return `${children.length} routes: ${pages.length} pages with loadComponent, ${topics.length} topics with loadComponent + loadChildren, ${eager.length} with an eager component`;
      },
    },
    {
      code: 'TOPICS (topics/topic-registry.ts): what the first download knows',
      run: () => {
        const outlined = TOPICS.reduce((sum, topic) => sum + topic.outline.length, 0);
        const built = TOPICS.reduce((sum, topic) => sum + topic.lessons.length, 0);
        const withContent = TOPICS.filter((topic) => topic.content).length;
        return `${TOPICS.length} topics, ${outlined} lessons outlined, ${built} built · lessons.ts loaders: ${withContent} (functions, not code)`;
      },
    },
    {
      code: "import('../../48-i18n/lessons') twice: what gets downloaded",
      run: async () => {
        const before = new Set(scripts());
        const first = await import('../../48-i18n/lessons');
        const afterFirst = scripts().filter((name) => !before.has(name));
        const seen = new Set(scripts());
        const second = await import('../../48-i18n/lessons');
        const afterSecond = scripts().filter((name) => !seen.has(name));
        return `first: new files ${afterFirst.length > 0 ? 'yes' : 'no'}, ${Object.keys(first.default).length} lessons · second: new files ${afterSecond.length}, the same module: ${first === second}`;
      },
    },
    {
      code: 'ThemeStore (core, @Service()): here, in a child injector, and provided again',
      run: () => {
        const here = this.env.get(ThemeStore);
        const child = createEnvironmentInjector([], this.env);
        const again = createEnvironmentInjector([ThemeStore], this.env);
        try {
          return `child injector: the same instance ${child.get(ThemeStore) === here} · providers: [ThemeStore]: the same instance ${again.get(ThemeStore) === here}`;
        } finally {
          child.destroy();
          again.destroy();
        }
      },
    },
    {
      code: 'Routes with providers: [Cart]: /orders, /menu, then /orders again',
      run: () => {
        carts = 0;
        return inSandbox(
          [
            { path: 'orders', component: OrdersPage, providers: [Cart, OrdersApi] },
            { path: 'menu', component: MenuPage, providers: [Cart] },
          ],
          async (box) => {
            // Each page shows the id of the cart it was given
            const read = () => box.host.textContent?.trim();
            await box.go('/orders');
            const orders = read();
            await box.go('/menu');
            const menu = read();
            await box.go('/orders');
            return `orders: ${orders} · menu: ${menu} · orders again: ${read()} · carts made: ${carts}`;
          },
        );
      },
    },
    {
      code: 'A /menu component injects OrdersApi, which only /orders provides',
      run: () =>
        inSandbox(
          [
            { path: 'orders', component: OrdersPage, providers: [Cart, OrdersApi] },
            { path: 'menu', component: MenuPeek, providers: [Cart] },
          ],
          async (box) => {
            await box.go('/orders');
            try {
              await box.go('/menu');
              return 'no error';
            } catch (error) {
              return `${build}: ${(error as Error).message.split('\n')[0]}`;
            }
          },
        ),
    },
    {
      code: '@Service() Kitchen, used only by a lazy route: when is it created?',
      run: () => {
        kitchens = 0;
        return inSandbox(
          [
            { path: '', component: MenuPage, providers: [Cart] },
            { path: 'kitchen', loadComponent: async () => KitchenPage },
          ],
          async (box) => {
            await box.go('/');
            const before = kitchens;
            await box.go('/kitchen');
            const after = kitchens;
            await box.go('/');
            await box.go('/kitchen');
            return `before /kitchen: ${before} · after: ${after} · after leaving and coming back: ${kitchens}`;
          },
        );
      },
    },
  ];
}
