import { ListRange } from '@angular/cdk/collections';
import {
  afterNextRender,
  ApplicationRef,
  Component,
  EnvironmentInjector,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { afterNextPaint } from '../_shared/work';
import { TaskListPlain, TaskViewport } from './task-viewport';

/** Lets the CDK measure the viewport, pick a range and render it. */
async function settle(appRef: ApplicationRef): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await afterNextPaint();
    await appRef.whenStable();
  }
}

const rowsIn = (host: HTMLElement) => host.querySelectorAll('.item').length;

/** Virtual scrolling with the CDK, measured: rows in the DOM, render time, the buffer. */
@Component({
  imports: [CaseList, TaskViewport],
  selector: 'app-virtual-scroll-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './virtual-scroll-demo.html',
})
export default class VirtualScrollDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  private readonly list = viewChild(TaskViewport);

  protected readonly firstVisible = signal(0);
  protected readonly range = signal<ListRange | null>(null);

  constructor() {
    afterNextRender(async () => {
      await settle(this.appRef);
      this.range.set(this.list()?.range() ?? null);
    });
  }

  protected onScroll(index: number): void {
    this.firstVisible.set(index);
    // the CDK renders the new range in the next frame
    requestAnimationFrame(() => this.range.set(this.list()?.range() ?? null));
  }

  protected readonly cases: Case[] = [
    {
      code: '<cdk-virtual-scroll-viewport itemSize="32"> 320px tall · 10,000 tasks',
      run: () =>
        measure(
          TaskViewport,
          this.env,
          async ({ instance, host }) => {
            await settle(this.appRef);
            const { start, end } = instance.range();
            return `rows in the DOM: ${rowsIn(host)} · rendered range ${start} to ${end}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'viewport.scrollToIndex(5000)',
      run: () =>
        measure(
          TaskViewport,
          this.env,
          async ({ instance, host }) => {
            await settle(this.appRef);
            instance.viewport().scrollToIndex(5000);
            await settle(this.appRef);
            const { start, end } = instance.range();
            const first = host.querySelector('.item .mono')!.textContent;
            return `rows in the DOM: ${rowsIn(host)} · rendered range ${start} to ${end} · first row ${first}`;
          },
          { attach: true },
        ),
    },
    {
      code: '@for over the same 10,000 tasks (no virtual scrolling)',
      run: () => measure(TaskListPlain, this.env, ({ host }) => `rows in the DOM: ${rowsIn(host)}`),
    },
    {
      code: 'viewport.scrollToIndex(9999): the very end of the list',
      run: () =>
        measure(
          TaskViewport,
          this.env,
          async ({ instance, host }) => {
            await settle(this.appRef);
            instance.viewport().scrollToIndex(9999);
            await settle(this.appRef);
            const last = [...host.querySelectorAll('.item .mono')].at(-1)!.textContent;
            return `rows in the DOM: ${rowsIn(host)} · last row ${last}`;
          },
          { attach: true },
        ),
    },
    {
      code: 'The defaults of itemSize: minBufferPx and maxBufferPx',
      run: () =>
        measure(TaskViewport, this.env, ({ instance }) => {
          const sizing = instance.sizing();
          return `minBufferPx ${sizing.minBufferPx} · maxBufferPx ${sizing.maxBufferPx} (pixels of extra rows above and below the view)`;
        }),
    },
    {
      code: 'How tall is the scrollable content? (.cdk-virtual-scroll-spacer)',
      run: () =>
        measure(
          TaskViewport,
          this.env,
          async ({ host }) => {
            await settle(this.appRef);
            const spacer = host.querySelector<HTMLElement>('.cdk-virtual-scroll-spacer')!;
            return `${spacer.style.height}: itemSize × 10,000, computed, never measured`;
          },
          { attach: true },
        ),
    },
  ];
}
