import {
  ApplicationRef,
  Component,
  enableProfiling,
  inject,
  isDevMode,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { disableDebugTools, enableDebugTools } from '@angular/platform-browser';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { inStoreApp } from '../../38-state-management/_shared/store-app';
import { makeTasks } from '../_shared/work';
import { TaskList, TaskListFixed } from './task-list';

/** What `ng.profiler.timeChangeDetection()` returns. */
interface PerfRecord {
  msPerTick: number;
  numTicks: number;
}

interface NgGlobal {
  ng?: { profiler?: { timeChangeDetection(): PerfRecord } };
}

/** The old Angular profiler: ticks the app for at least 500 ms (and 5 times) and averages. */
function timeChangeDetection(list: Type<unknown>): Promise<PerfRecord> {
  return inStoreApp([], (app) => {
    const ref = app.mount(list);
    enableDebugTools(ref);
    try {
      return (globalThis as NgGlobal).ng!.profiler!.timeChangeDetection();
    } finally {
      disableDebugTools();
    }
  });
}

/** Profiling, measured: a slow template, the old profiler, Chrome DevTools marks. */
@Component({
  imports: [CaseList, TaskList, TaskListFixed],
  selector: 'app-profiling-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './profiling-demo.html',
})
export default class ProfilingDemo {
  private readonly appRef = inject(ApplicationRef);
  private readonly slowList = viewChild(TaskList);
  private readonly fixedList = viewChild(TaskListFixed);

  protected readonly fixed = signal(false);
  protected readonly last = signal<{ ms: number; calls: number } | null>(null);
  protected readonly profiling = signal(false);
  protected readonly devMode = isDevMode();
  private stopProfiling: (() => void) | null = null;

  // LIVE: time one change detection pass of the whole page
  protected measureOnePass(): void {
    const list = this.fixed() ? this.fixedList() : this.slowList();
    if (!list) return;
    const before = list.calls;
    list.markForCheck(); // as if something in the list changed
    const start = performance.now();
    this.appRef.tick();
    this.last.set({ ms: performance.now() - start, calls: list.calls - before });
  }

  protected toggleFix(): void {
    this.fixed.update((fixed) => !fixed);
    this.last.set(null);
  }

  protected toggleProfiling(): void {
    if (this.stopProfiling) {
      this.stopProfiling();
      this.stopProfiling = null;
    } else {
      this.stopProfiling = enableProfiling();
    }
    this.profiling.set(this.stopProfiling !== null);
  }

  protected readonly cases: Case[] = [
    {
      code: 'appRef.tick() while nothing is marked dirty: how many score() calls?',
      run: () =>
        inStoreApp([], (app) => {
          const list = app.mount(TaskList).instance;
          list.calls = 0;
          app.appRef.tick();
          return `${list.calls} calls: a zoneless tick checks only views marked dirty`;
        }),
    },
    {
      code: 'list.markForCheck(), then appRef.tick(): how many score() calls?',
      run: () =>
        inStoreApp([], (app) => {
          const list = app.mount(TaskList).instance;
          list.calls = 0;
          list.markForCheck();
          app.appRef.tick();
          return `${list.calls} calls, one per row`;
        }),
    },
    {
      code: 'Time one checked pass: 20 rows, each calls a 1 ms method',
      run: () =>
        inStoreApp([], (app) => {
          const list = app.mount(TaskList).instance;
          list.markForCheck();
          const start = performance.now();
          app.appRef.tick();
          return `≥ 20 ms: ${performance.now() - start >= 20}`;
        }),
    },
    {
      code: 'The same pass with the rows scored once by computed()',
      run: () =>
        inStoreApp([], (app) => {
          const list = app.mount(TaskListFixed).instance;
          list.calls = 0;
          list.markForCheck();
          const start = performance.now();
          app.appRef.tick();
          return `under 1 ms: ${performance.now() - start < 1} · scores computed again: ${list.calls}`;
        }),
    },
    {
      code: 'ng.profiler.timeChangeDetection() on the slow list (it only calls appRef.tick())',
      run: async () => {
        const { msPerTick, numTicks } = await timeChangeDetection(TaskList);
        return `ran ≥ 5 passes: ${numTicks >= 5} · under 1 ms per pass: ${msPerTick < 1} (nothing was dirty, so nothing was checked)`;
      },
    },
    {
      code: 'enableProfiling(), then a checked pass: marks for the Chrome DevTools Performance panel',
      run: () =>
        inStoreApp([], (app) => {
          const list = app.mount(TaskList).instance;
          const tracks: string[] = [];
          const names: string[] = [];
          const original = console.timeStamp;
          console.timeStamp = (...args: unknown[]) => {
            names.push(String(args[0]));
            if (args[3]) tracks.push(String(args[3]));
          };
          const stop = enableProfiling();
          try {
            list.markForCheck();
            app.appRef.tick();
          } finally {
            stop();
            console.timeStamp = original;
          }
          return isDevMode()
            ? `development build: track "${tracks[0]}" · a "TaskList" entry: ${names.some((name) => name.includes('TaskList'))} · a "Change detection" entry: ${names.some((name) => name.startsWith('Change detection'))}`
            : `production build: ${names.length} marks (enableProfiling() does nothing)`;
        }),
    },
    {
      code: "performance.measure('sort 10,000 tasks', start): your own code on the timeline",
      run: () => {
        const tasks = makeTasks(10_000);
        performance.mark('sort-start');
        tasks.sort((a, b) => a.owner.localeCompare(b.owner));
        const entry = performance.measure('sort 10,000 tasks', 'sort-start');
        performance.clearMarks('sort-start');
        performance.clearMeasures('sort 10,000 tasks');
        return `entryType "${entry.entryType}" · name "${entry.name}" · duration in ms: ${typeof entry.duration === 'number'}`;
      },
    },
  ];
}
