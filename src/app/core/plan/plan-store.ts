import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '../platform/browser-storage';
import { dayOf, daysBetween } from '../platform/days';

const KEY = 'ngm-plan';
const DAY = /^\d{4}-\d\d-\d\d$/;

export interface PlanDates {
  start: string;
  interview: string;
}

/** When the reader's interview is, kept in this browser. The plan itself is made from it. */
@Service()
export class PlanStore {
  private readonly storage = inject(BrowserStorage);
  private readonly saved = signal<PlanDates | null>(null);

  /** Empty until the first render in a browser: the server has no "today". */
  readonly today = signal('');
  readonly dates = this.saved.asReadonly();
  /** Whole days until the interview; 0 on the day itself, negative after it. */
  readonly daysLeft = computed(() => {
    const dates = this.saved();
    return dates && this.today() ? daysBetween(this.today(), dates.interview) : null;
  });

  constructor() {
    afterNextRender(() => {
      this.today.set(dayOf(new Date()));
      this.saved.set(readDates(this.storage.get(KEY)));
    });
  }

  /** Starts a plan today. */
  start(interview: string): void {
    if (!DAY.test(interview) || interview < this.today()) return;
    this.saved.set({ start: this.today(), interview });
    this.storage.set(KEY, JSON.stringify(this.saved()));
  }

  clear(): void {
    this.saved.set(null);
    this.storage.set(KEY, '');
  }
}

function readDates(raw: string | null): PlanDates | null {
  try {
    const { start, interview } = JSON.parse(raw || '{}') as Partial<PlanDates>;
    return start && interview && DAY.test(start) && DAY.test(interview) && start <= interview
      ? { start, interview }
      : null;
  } catch {
    return null;
  }
}
