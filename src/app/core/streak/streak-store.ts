import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '../platform/browser-storage';
import { addDays, dayOf } from '../platform/days';

const KEY = 'ngm-days';
const DAY = /^\d{4}-\d\d-\d\d$/;

/** Days in a row up to today. A day that isn't over yet doesn't break the row. */
export function streakOf(days: ReadonlySet<string>, today: string): number {
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** The days on which the reader solved something or said an interview answer, in this browser. */
@Service()
export class StreakStore {
  private readonly storage = inject(BrowserStorage);
  private readonly days = signal<ReadonlySet<string>>(new Set());

  /** Empty until the first render in a browser. */
  readonly today = signal('');
  readonly doneToday = computed(() => this.days().has(this.today()));
  readonly streak = computed(() => (this.today() ? streakOf(this.days(), this.today()) : 0));
  /** The last seven days, today last. */
  readonly week = computed(() =>
    this.today()
      ? Array.from({ length: 7 }, (_, index) => {
          const day = addDays(this.today(), index - 6);
          return { day, done: this.days().has(day) };
        })
      : [],
  );

  constructor() {
    afterNextRender(() => {
      this.today.set(dayOf(new Date()));
      this.days.set(readDays(this.storage.get(KEY)));
    });
  }

  /** The reader practised. The date is read again: a page can stay open past midnight. */
  practised(): void {
    this.today.set(dayOf(new Date()));
    if (this.doneToday()) return;
    this.days.update((days) => new Set([...days, this.today()]));
    this.storage.set(KEY, JSON.stringify([...this.days()].sort()));
  }
}

function readDays(raw: string | null): Set<string> {
  try {
    const value: unknown = JSON.parse(raw ?? '[]');
    return new Set(Array.isArray(value) ? value.filter((day) => DAY.test(String(day))) : []);
  } catch {
    return new Set();
  }
}
