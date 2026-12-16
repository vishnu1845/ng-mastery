import { ChangeDetectionStrategy, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { Order, OrderRow } from './order-row';
import { OrdersPage } from './orders-page';

// PROBES

/** The lone row with a plain value and a plain handler: no services anywhere. */
@Component({
  selector: 'app-row-host',
  imports: [OrderRow],
  template: '<app-order-row [order]="order" (served)="emitted.push($event)" />',
})
class RowHost {
  readonly order: Order = { id: 1, guest: 'Naruto', dish: 'Miso ramen', status: 'cooking' };
  readonly emitted: number[] = [];
}

// MEASURING

/** One more change detection pass, a microtask after the last one (see RenderCount). */
async function refresh(mounted: Mounted<unknown>): Promise<void> {
  await Promise.resolve();
  mounted.ref.changeDetectorRef.detectChanges();
}

/** Render counts of the page and of each row. */
function counts(page: OrdersPage): string {
  return `page ${page.renders.value}, rows ${page
    .rows()
    .map((row) => row.renders.value)
    .join(' ')}`;
}

@Component({
  selector: 'app-smart-vs-dumb-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, OrdersPage],
  templateUrl: './smart-vs-dumb-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class SmartVsDumbDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'The dumb OrderRow alone: [order]="naruto", no providers',
      run: () =>
        measure(RowHost, this.env, (mounted) => {
          return `renders: "${mounted.host.querySelector('.who')!.textContent}" · status: ${mounted.host.querySelector('.status')!.textContent}`;
        }),
    },
    {
      code: 'Clicking Serve on the lone row',
      run: () =>
        measure(RowHost, this.env, (mounted) => {
          mounted.host.querySelector('button')!.click();
          mounted.ref.changeDetectorRef.detectChanges();
          return `served emitted: [${mounted.instance.emitted}] · the row still says: ${mounted.host.querySelector('.status')!.textContent} (only the parent can change it)`;
        }),
    },
    {
      code: 'OrdersPage: book.serve(2) makes a new array and a new order 2',
      run: () =>
        measure(OrdersPage, this.env, async (mounted) => {
          const page = mounted.instance;
          const before = counts(page);
          page.book.serve(2);
          await refresh(mounted);
          return `before: ${before} · after: ${counts(page)}`;
        }),
    },
    {
      code: 'OrdersPage: typing a kitchen note (page state the rows never see)',
      run: () =>
        measure(OrdersPage, this.env, async (mounted) => {
          const page = mounted.instance;
          const before = counts(page);
          await mounted.type('input', 'No onions for Goku');
          await refresh(mounted);
          return `before: ${before} · after: ${counts(page)}`;
        }),
    },
    {
      code: "book.serveInPlace(3): order.status = 'served' on the same object",
      run: () =>
        measure(OrdersPage, this.env, async (mounted) => {
          const page = mounted.instance;
          page.book.serveInPlace(3);
          await refresh(mounted);
          const shown = mounted.host.querySelectorAll('.status')[2].textContent;
          return `the data says: ${page.book.orders()[2].status} · row 3 shows: ${shown} · ${counts(page)}`;
        }),
    },
    {
      code: "Clicking row 1's Serve button inside the page",
      run: () =>
        measure(OrdersPage, this.env, async (mounted) => {
          mounted.host.querySelector<HTMLButtonElement>('app-order-row button')!.click();
          await refresh(mounted);
          const status = mounted.host.querySelector('.status')!.textContent;
          return `${mounted.host.querySelector('[data-testid=page-log]')!.textContent!.split('·')[1].trim()} · row 1 now shows: ${status}`;
        }),
    },
  ];
}
