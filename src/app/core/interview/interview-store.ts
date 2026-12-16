import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '../platform/browser-storage';

const KEY = 'ngm-interview';

/** How a practice answer went: said it well, or needs another go. */
export type Mark = 'knew' | 'revise';

/**
 * Interview practice marks, keyed by "topic/lesson". Saved in localStorage and loaded after the
 * first render, like the lesson progress, so the server HTML and the first browser render match.
 */
@Service()
export class InterviewStore {
  private readonly storage = inject(BrowserStorage);
  private readonly marks = signal<Readonly<Record<string, Mark>>>({});

  /** Every mark, for counts across topics. */
  readonly all = computed(() => this.marks());

  constructor() {
    afterNextRender(() => this.marks.set(readMarks(this.storage.get(KEY))));
  }

  markOf(key: string): Mark | undefined {
    return this.marks()[key];
  }

  /** Sets a mark; the same mark again clears it. */
  toggle(key: string, mark: Mark): void {
    this.marks.update((marks) => {
      const next = { ...marks };
      if (next[key] === mark) delete next[key];
      else next[key] = mark;
      return next;
    });
    this.storage.set(KEY, JSON.stringify(this.marks()));
  }

  /** How many answers of a topic were marked each way. */
  tally(topicSlug: string): Record<Mark, number> {
    const counts = { knew: 0, revise: 0 };
    for (const [key, mark] of Object.entries(this.marks())) {
      if (key.startsWith(`${topicSlug}/`)) counts[mark]++;
    }
    return counts;
  }
}

/** Saved marks, or none when nothing is saved or the data is broken. */
function readMarks(raw: string | null): Record<string, Mark> {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        (entry): entry is [string, Mark] => entry[1] === 'knew' || entry[1] === 'revise',
      ),
    );
  } catch {
    return {};
  }
}
