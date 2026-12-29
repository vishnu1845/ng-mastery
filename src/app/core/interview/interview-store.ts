import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '../platform/browser-storage';
import { addDays, dayOf } from '../platform/days';
import { StreakStore } from '../streak/streak-store';

const KEY = 'ngm-interview';

/** How a practice answer went: said it well, or needs another go. */
export type Mark = 'knew' | 'revise';

export interface Review {
  mark: Mark;
  /** Missed questions only: how often the reader knew it since then. */
  step?: number;
  /** Missed questions only: the day to ask it again. */
  due?: string;
}

/** A missed question comes back after 1 day, then 3, then 7. Known three times, it stays away. */
const DAYS = [1, 3, 7];

export function nextReview(previous: Review | undefined, mark: Mark, today: string): Review {
  if (mark === 'revise') return { mark, step: 0, due: addDays(today, DAYS[0]) };
  if (previous?.step === undefined) return { mark };
  const step = previous.step + 1;
  return step < DAYS.length ? { mark, step, due: addDays(today, DAYS[step]) } : { mark };
}

/**
 * Interview practice, keyed by "topic/lesson": how each answer went, and when a missed one comes
 * back. Saved in localStorage and loaded after the first render, like the lesson progress, so the
 * server HTML and the first browser render match.
 */
@Service()
export class InterviewStore {
  private readonly storage = inject(BrowserStorage);
  private readonly streak = inject(StreakStore);
  private readonly reviews = signal<Readonly<Record<string, Review>>>({});
  private readonly today = signal('');

  /** Every review, for counts across topics. */
  readonly all = this.reviews.asReadonly();
  /** Missed before, and time to answer again. The oldest first. */
  readonly due = computed(() =>
    Object.entries(this.reviews())
      .filter(([, { due }]) => due && due <= this.today())
      .sort(([, a], [, b]) => a.due!.localeCompare(b.due!))
      .map(([key]) => key),
  );

  constructor() {
    afterNextRender(() => {
      this.today.set(dayOf(new Date()));
      this.reviews.set(readReviews(this.storage.get(KEY), this.today()));
    });
  }

  markOf(key: string): Mark | undefined {
    return this.reviews()[key]?.mark;
  }

  /** The answer was just said out loud: save how it went, and plan when it comes back. */
  answer(key: string, mark: Mark): void {
    this.streak.practised();
    this.save({ ...this.reviews(), [key]: nextReview(this.reviews()[key], mark, this.today()) });
  }

  /** Sets a mark in the list; the same mark again clears it. */
  toggle(key: string, mark: Mark): void {
    if (this.markOf(key) !== mark) return this.answer(key, mark);
    const next = { ...this.reviews() };
    delete next[key];
    this.save(next);
  }

  /** How many answers of a topic were marked each way. */
  tally(topicSlug: string): Record<Mark, number> {
    const counts = { knew: 0, revise: 0 };
    for (const [key, { mark }] of Object.entries(this.reviews())) {
      if (key.startsWith(`${topicSlug}/`)) counts[mark]++;
    }
    return counts;
  }

  private save(reviews: Record<string, Review>): void {
    this.reviews.set(reviews);
    this.storage.set(KEY, JSON.stringify(reviews));
  }
}

/** Saved reviews, or none when nothing is saved or the data is broken. */
function readReviews(raw: string | null, today: string): Record<string, Review> {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).flatMap(([key, saved]): [string, Review][] => {
        // Before December 2026 only the mark was saved: those to revise are due today
        if (saved === 'knew') return [[key, { mark: 'knew' }]];
        if (saved === 'revise') return [[key, { mark: 'revise', step: 0, due: today }]];
        return isReview(saved) ? [[key, saved]] : [];
      }),
    );
  } catch {
    return {};
  }
}

function isReview(value: unknown): value is Review {
  const { mark, step, due } = (value ?? {}) as Partial<Review>;
  const hasPlan = typeof step === 'number' && /^\d{4}-\d\d-\d\d$/.test(due ?? '');
  return (mark === 'knew' || mark === 'revise') && (hasPlan || (step ?? due) === undefined);
}
