import { ApplicationRef, Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../_shared/zone-app';
import { LiveTicker, Ticker, TickerPanel } from './tickers';

const price = (box: Mounted<unknown>) =>
  box.host.querySelector('[data-testid="price"]')!.textContent!.trim();

/** markForCheck(), detectChanges(), detach() and reattach(), measured. */
@Component({
  imports: [CaseList, LiveTicker],
  selector: 'app-change-detector-ref-demo',
  styleUrl: '../_shared/cd-lesson.scss',
  templateUrl: './change-detector-ref-demo.html',
})
export default class ChangeDetectorRefDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);

  /** The ticker in this app: run `act`, wait until stable, read the screen and the ticks. */
  private ticker(act: (ticker: Ticker, screen: () => string) => string | void): Promise<string> {
    return measure(
      Ticker,
      this.env,
      async (box) => {
        await wait(20);
        const before = box.instance.ticks;
        const now = act(box.instance, () => price(box)) ?? '';
        await wait(50);
        return `${now}screen "${price(box)}" · ticks ${box.instance.ticks - before}`;
      },
      { attach: true },
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'setTimeout(() => { this.price++; })',
      run: () =>
        this.ticker((ticker) => {
          setTimeout(() => ticker.price++, 0);
        }),
    },
    {
      code: 'setTimeout(() => { this.price++; this.cdr.markForCheck(); })',
      run: () =>
        this.ticker((ticker) => {
          setTimeout(() => {
            ticker.price++;
            ticker.cdr.markForCheck();
          }, 0);
        }),
    },
    {
      code: 'this.price++; this.cdr.detectChanges(): read the screen on the next line',
      run: () =>
        this.ticker((ticker, screen) => {
          ticker.price++;
          ticker.cdr.detectChanges();
          return `next line "${screen()}" · `;
        }),
    },
    {
      code: "The parent's title and the child's price change; the child calls detectChanges()",
      run: () =>
        measure(TickerPanel, this.env, async (box) => {
          await box.settle();
          box.instance.title = 'Ichiraku Ramen';
          box.instance.ticker().price = 105;
          box.instance.ticker().cdr.detectChanges();
          const title = box.host.querySelector('[data-testid="title"]')!.textContent;
          return `parent "${title}" · child "${price(box)}"`;
        }),
    },
    {
      code: 'cdr.detach(), then volume.set(5): a signal',
      run: () =>
        this.ticker((ticker) => {
          ticker.cdr.detach();
          ticker.volume.set(5);
        }),
    },
    {
      code: 'cdr.detach(), then price++ and markForCheck()',
      run: () =>
        this.ticker((ticker) => {
          ticker.cdr.detach();
          ticker.price++;
          ticker.cdr.markForCheck();
        }),
    },
    {
      code: 'cdr.detach(), price++, then cdr.detectChanges()',
      run: () =>
        this.ticker((ticker) => {
          ticker.cdr.detach();
          ticker.price++;
          ticker.cdr.detectChanges();
        }),
    },
    {
      code: 'cdr.detach(), volume.set(5), then cdr.reattach()',
      run: () =>
        this.ticker((ticker) => {
          ticker.cdr.detach();
          ticker.volume.set(5);
          ticker.cdr.reattach();
        }),
    },
  ];
}
