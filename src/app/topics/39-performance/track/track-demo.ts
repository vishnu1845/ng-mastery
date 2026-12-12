import {
  ApplicationRef,
  Component,
  EnvironmentInjector,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { resetRowStats, rowStats, TaskTable, TrackMode } from './task-rows';

const MODES: { mode: TrackMode; code: string }[] = [
  { mode: 'id', code: 'track task.id' },
  { mode: 'identity', code: 'track task' },
  { mode: 'index', code: 'track $index' },
];

function stats(): string {
  const { created, destroyed, updated } = rowStats;
  return `${destroyed} destroyed · ${created} created · ${updated} given a new task`;
}

/** @for track at 1,000 rows, measured: what each key costs on a refetch. */
@Component({
  imports: [CaseList, TaskTable],
  selector: 'app-track-demo',
  styleUrl: '../_shared/perf-lesson.scss',
  templateUrl: './track-demo.html',
})
export default class TrackDemo {
  private readonly env = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  private readonly table = viewChild(TaskTable);

  protected readonly modes = MODES;
  protected readonly mode = signal<TrackMode>('id');
  protected readonly shown = signal(false);
  protected readonly result = signal('');

  protected readonly refetch = (table: TaskTable) => table.refetch();
  protected readonly loadMore = (table: TaskTable) => table.loadMore();
  protected readonly removeFirst = (table: TaskTable) => table.removeFirst();

  /** Runs one change to the live table, renders it now, and shows what it cost. */
  protected act(change: (table: TaskTable) => void): void {
    const table = this.table();
    if (!table) return;
    resetRowStats();
    const start = performance.now();
    change(table);
    this.appRef.tick();
    this.result.set(`${(performance.now() - start).toFixed(1)} ms · ${stats()}`);
  }

  protected pick(mode: TrackMode): void {
    this.mode.set(mode);
    this.result.set('');
  }

  /** Mounts a 1,000-row table with this key, makes one change, and counts the row work. */
  private run(mode: TrackMode, change: (table: TaskTable) => void): Promise<string> {
    return measure(TaskTable, this.env, ({ ref, instance }) => {
      ref.setInput('mode', mode);
      ref.changeDetectorRef.detectChanges();
      resetRowStats();
      change(instance);
      ref.changeDetectorRef.detectChanges();
      return stats();
    });
  }

  protected readonly cases: Case[] = [
    ...MODES.map(({ mode, code }) => ({
      code: `1,000 rows, ${code}: refetch (the same tasks, new objects)`,
      run: () => this.run(mode, (table) => table.refetch()),
    })),
    {
      code: 'track task: did the refetch print a warning?',
      run: async () => {
        const warnings: string[] = [];
        const original = console.warn;
        console.warn = (message: string) => warnings.push(String(message));
        try {
          await this.run('identity', (table) => table.refetch());
        } finally {
          console.warn = original;
        }
        const code = warnings.find((w) => w.includes('NG0956'))?.match(/NG0956/)?.[0];
        return isDevMode()
          ? `development build: ${code ?? 'no warning'} · "re-creation of the entire collection of size 1000": ${warnings.some((w) => w.includes('size 1000'))}`
          : `production build: ${warnings.length} warnings (NG0956 is a development-only check)`;
      },
    },
    {
      code: 'Time it: refetch 1,000 rows with track task.id vs track task',
      run: async () => {
        const time = async (mode: TrackMode) =>
          measure(TaskTable, this.env, ({ ref, instance }) => {
            ref.setInput('mode', mode);
            ref.changeDetectorRef.detectChanges();
            const start = performance.now();
            instance.refetch();
            ref.changeDetectorRef.detectChanges();
            return performance.now() - start;
          });
        const byId = await time('id');
        const byIdentity = await time('identity');
        return `track task is slower: ${byIdentity > byId} (it rebuilds every row)`;
      },
    },
    {
      code: '1,000 rows, track task.id: load the next page of 50',
      run: () => this.run('id', (table) => table.loadMore()),
    },
    ...(['id', 'index'] as TrackMode[]).map((mode) => ({
      code: `1,000 rows, ${mode === 'id' ? 'track task.id' : 'track $index'}: remove the first row`,
      run: () => this.run(mode, (table) => table.removeFirst()),
    })),
  ];
}
