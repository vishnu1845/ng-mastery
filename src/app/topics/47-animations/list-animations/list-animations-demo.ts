import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  inject,
  signal,
  Type,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { Order, OrderQueue } from './order-queue';

// PROBES: the same list, tracked by id or by $index

const LIST_STYLES = `
  .in { animation: fade 300ms linear backwards; animation-delay: calc(var(--i, 0) * 60ms); }
  .out { animation: fade 300ms linear reverse forwards; }
  @keyframes fade { from { opacity: 0; } }
`;

const START: Order[] = [
  { id: 1, name: 'Naruto' },
  { id: 2, name: 'Goku' },
  { id: 3, name: 'Mikasa' },
  { id: 4, name: 'Sasuke' },
];

@Component({
  selector: 'app-by-id',
  template: `<ul>
    @for (order of orders(); track order.id) {
      <li animate.enter="in" animate.leave="out" [style.--i]="$index">{{ order.name }}</li>
    } @empty {
      <li class="empty">No orders</li>
    }
  </ul>`,
  styles: LIST_STYLES,
})
class ById {
  readonly orders = signal<Order[]>(START);
}

@Component({
  selector: 'app-by-index',
  template: `<ul>
    @for (order of orders(); track $index) {
      <li animate.enter="in" animate.leave="out">{{ order.name }}</li>
    }
  </ul>`,
  styles: LIST_STYLES,
})
class ByIndex {
  readonly orders = signal<Order[]>(START);
}

// MEASURING

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

async function timeUntil(done: () => boolean, max = 4000): Promise<number> {
  const start = performance.now();
  while (!done()) {
    if (performance.now() - start > max) return Infinity;
    await frame();
  }
  return performance.now() - start;
}

const about = (ms: number, low: number, high: number, label: string) =>
  ms >= low && ms < high ? label : `${Math.round(ms)} ms`;

type Lists = ById | ByIndex;

/** The rows on screen, with the leaving ones marked. */
const rows = (host: HTMLElement) =>
  [...host.querySelectorAll('li')]
    .map((li) =>
      li.classList.contains('out') ? `(${li.textContent!.trim()})` : li.textContent!.trim(),
    )
    .join(', ');

const leftOnly = (host: HTMLElement) => () =>
  !host.querySelector('li.out') && !host.querySelector('li.in');

@Component({
  selector: 'app-list-animations-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrderQueue],
  templateUrl: './list-animations-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class ListAnimationsDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  private probe<T extends Lists>(
    type: Type<T>,
    run: (list: T, host: HTMLElement) => Promise<string>,
  ) {
    return measure(
      type,
      this.env,
      async ({ instance, host }) => {
        await this.appRef.whenStable();
        await timeUntil(leftOnly(host));
        return run(instance, host);
      },
      { attach: true },
    );
  }

  private async set(list: Lists, orders: Order[]): Promise<void> {
    list.orders.set(orders);
    await this.appRef.whenStable();
  }

  protected readonly cases: Case[] = [
    {
      code: 'track order.id: remove Goku from the middle',
      run: () =>
        this.probe(ById, async (list, host) => {
          const naruto = host.querySelector('li');
          await this.set(
            list,
            START.filter((order) => order.name !== 'Goku'),
          );
          const during = rows(host);
          await timeUntil(leftOnly(host));
          return `during: ${during} · after: ${rows(host)} · Naruto kept its <li>: ${host.querySelector('li') === naruto}`;
        }),
    },
    {
      code: 'track $index: remove Goku from the middle',
      run: () =>
        this.probe(ByIndex, async (list, host) => {
          await this.set(
            list,
            START.filter((order) => order.name !== 'Goku'),
          );
          const during = rows(host);
          await timeUntil(leftOnly(host));
          return `during: ${during} · after: ${rows(host)}`;
        }),
    },
    {
      code: 'track order.id: reverse the list',
      run: () =>
        this.probe(ById, async (list, host) => {
          const before = [...host.querySelectorAll('li')];
          await this.set(list, [...START].reverse());
          const animating =
            [...host.querySelectorAll('li.in, li.out')]
              .map((li) => `${li.textContent!.trim()} (${li.className})`)
              .join(', ') || 'none';
          const same = [...host.querySelectorAll('li')].every((li) => before.includes(li));
          return `rows animating: ${animating} · same <li> elements, moved: ${same} · ${rows(host)}`;
        }),
    },
    {
      code: 'track order.id: the same orders as new objects (fresh data from the server)',
      run: () =>
        this.probe(ById, async (list, host) => {
          await this.set(
            list,
            START.map((order) => ({ ...order })),
          );
          return `rows animating: ${host.querySelectorAll('li.in, li.out').length}`;
        }),
    },
    {
      code: 'track $index: a new list with other people',
      run: () =>
        this.probe(ByIndex, async (list, host) => {
          await this.set(list, [
            { id: 7, name: 'Zoro' },
            { id: 8, name: 'Alice' },
          ]);
          return `during: ${rows(host)} · entering: ${host.querySelectorAll('li.in').length}`;
        }),
    },
    {
      code: 'add 3 orders at once, animation-delay: calc(var(--i) * 60ms)',
      run: () =>
        this.probe(ById, async (list, host) => {
          await this.set(list, [
            ...START,
            { id: 5, name: 'Kakashi' },
            { id: 6, name: 'Zoro' },
            { id: 7, name: 'Alice' },
          ]);
          const delays = [...host.querySelectorAll('li.in')].map(
            (li) => getComputedStyle(li).animationDelay,
          );
          const ms = await timeUntil(leftOnly(host));
          return `delays: ${delays.join(', ')} · all done after ${about(ms, 600, 1100, 'about 660 ms (300 + 6 × 60)')}`;
        }),
    },
    {
      code: 'remove every order: when does @empty show?',
      run: () =>
        this.probe(ById, async (list, host) => {
          await this.set(list, []);
          const during = rows(host);
          await timeUntil(leftOnly(host));
          return `during: ${during} · after: ${rows(host)}`;
        }),
    },
  ];
}
