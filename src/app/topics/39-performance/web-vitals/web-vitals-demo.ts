import { afterNextRender, Component, ElementRef, signal, viewChild } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { wait } from '../../38-state-management/_shared/store-app';
import { afterNextPaint, busyWait } from '../_shared/work';
import { clickDuration, clsOf, largestPaint, Shift, watchShifts } from './vitals';

const BANNER = '<div style="height:80px;background:#fde68a;color:#000">Sale: 20% off today</div>';

/**
 * Puts a small card at the top of the screen, waits `delayMs`, then a banner arrives above its text.
 * `reserve` keeps the banner's space empty from the start (min-height), like a skeleton.
 */
async function bannerShifts(delayMs: number, reserve: boolean): Promise<Shift[]> {
  const card = document.createElement('div');
  card.style.cssText =
    'position:fixed;top:0;left:0;z-index:50;width:300px;padding:8px;background:#fff;color:#000';
  card.innerHTML = `<div class="slot" style="min-height:${reserve ? 80 : 0}px"></div><p>Order #1042 for Naruto is on its way.</p>`;
  document.body.append(card);
  await afterNextPaint();
  const watch = watchShifts(card);
  await wait(delayMs);
  card.querySelector('.slot')!.innerHTML = BANNER;
  await afterNextPaint();
  await afterNextPaint();
  const shifts = watch.stop();
  card.remove();
  return shifts;
}

function describe(shifts: Shift[]): string {
  if (shifts.length === 0) return '0 layout shifts · CLS adds 0';
  const recent = shifts.every((shift) => shift.hadRecentInput);
  return `${shifts.length} layout shift${shifts.length > 1 ? 's' : ''} · hadRecentInput: ${recent} · ${
    clsOf(shifts) === 0 ? 'CLS adds 0' : 'CLS adds more than 0: true'
  }`;
}

/** The click that is running right now (cases run inside the button's click handler). */
function currentClick(): Event {
  return (window as { event?: Event }).event!;
}

/** Core Web Vitals, measured: layout shifts, a slow click, the largest paint. */
@Component({
  imports: [CaseList],
  selector: 'app-web-vitals-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './web-vitals-demo.html',
})
export default class WebVitalsDemo {
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');

  // CLS
  protected readonly banner = signal(false);
  protected readonly reserve = signal(false);
  protected readonly loading = signal(false);
  protected readonly shiftResult = signal('');

  // INP
  protected readonly clickResult = signal('');

  // LCP
  protected readonly lcp = signal('reading…');

  constructor() {
    afterNextRender(async () => {
      const found = await largestPaint();
      this.lcp.set(
        found
          ? `${Math.round(found.size).toLocaleString('en-US')} px² painted at ${Math.round(found.ms)} ms`
          : 'no entry yet',
      );
    });
  }

  protected async loadBanner(reserve: boolean): Promise<void> {
    this.banner.set(false);
    this.reserve.set(reserve);
    this.loading.set(true);
    this.shiftResult.set('');
    await afterNextPaint();
    const watch = watchShifts(this.card().nativeElement);
    await wait(800); // like a slow ad or a late API response
    this.banner.set(true);
    await afterNextPaint();
    await afterNextPaint();
    this.loading.set(false);
    this.shiftResult.set(describe(watch.stop()));
  }

  protected async slowClick(event: Event, yieldFirst: boolean): Promise<void> {
    this.clickResult.set('measuring…');
    const duration = clickDuration(event);
    if (yieldFirst) await afterNextPaint();
    busyWait(300);
    const ms = await duration;
    this.clickResult.set(
      ms === null
        ? 'under 16 ms (too fast to be reported)'
        : `${Math.round(ms)} ms to the next paint`,
    );
  }

  protected readonly cases: Case[] = [
    {
      code: 'A banner pushes the text down right after your click (under 500 ms)',
      run: async () => describe(await bannerShifts(0, false)),
    },
    {
      code: 'The same banner arrives 800 ms after the click',
      run: async () => describe(await bannerShifts(800, false)),
    },
    {
      code: 'The same banner, 800 ms later, into a slot with min-height: 80px',
      run: async () => describe(await bannerShifts(800, true)),
    },
    {
      code: 'This click handler blocks the main thread for 250 ms',
      run: async () => {
        const duration = clickDuration(currentClick());
        busyWait(250);
        const ms = await duration;
        return `Event Timing duration ≥ 250 ms: ${ms !== null && ms >= 250} (INP is "good" up to 200 ms)`;
      },
    },
    {
      code: 'Yield first (await the next paint), then the same 250 ms of work',
      run: async () => {
        const duration = clickDuration(currentClick());
        await afterNextPaint();
        busyWait(250);
        const ms = await duration;
        return `Event Timing duration under 100 ms: ${ms === null || ms < 100}`;
      },
    },
    {
      code: "new PerformanceObserver(…).observe({ type: 'largest-contentful-paint', buffered: true })",
      run: async () => {
        const found = await largestPaint();
        return found
          ? `an LCP entry for this page · size in px² > 0: ${found.size > 0} · painted after page start: ${found.ms > 0}`
          : 'no LCP entry';
      },
    },
  ];
}
