import { Component, signal } from '@angular/core';
import { CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { labCase } from '../_shared/lab-case';
import { debounce } from './debounce';

/** Fake timers: a test moves the clock instead of waiting for it. */
@Component({
  imports: [CaseList],
  selector: 'app-fake-timers-demo',
  styleUrls: [
    '../../39-performance/_shared/perf-lesson.scss',
    '../../41-build-compilation/_shared/build-lesson.scss',
  ],
  templateUrl: './fake-timers-demo.html',
})
export default class FakeTimersDemo {
  protected readonly keystrokes = signal(0);
  protected readonly searches = signal<string[]>([]);
  private readonly search = debounce(
    (value: string) => this.searches.update((list) => [...list, value]),
    300,
  );

  protected typed(value: string): void {
    this.keystrokes.update((count) => count + 1);
    this.search(value);
  }

  protected readonly cases = [
    labCase('vi.useFakeTimers(); type R, Ra, Ram; advanceTimersByTime(299), then (1)', (lab) =>
      lab.timerCases.debounce(),
    ),
    labCase('setTimeout(done, 60_000), then advanceTimersByTime(60_000)', (lab) =>
      lab.timerCases.speed(),
    ),
    labCase("vi.setSystemTime(new Date('2030-04-01T09:00:00Z'))", (lab) =>
      lab.timerCases.systemTime(),
    ),
    labCase('After vi.useRealTimers()', (lab) => lab.timerCases.restored()),
    labCase('vi.useFakeTimers() outside the Vitest runner, no settings given', (lab) =>
      lab.timerCases.noRunner(),
    ),
    labCase('fakeAsync(() => …)() in a zoneless app (no Zone.js)', (lab) =>
      lab.timerCases.fakeAsyncWithoutZone(),
    ),
  ];
}
