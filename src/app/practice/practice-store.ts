import { afterNextRender, computed, inject, Service, signal } from '@angular/core';
import { BrowserStorage } from '@core/platform/browser-storage';
import { StreakStore } from '@core/streak/streak-store';

const KEY = 'ngm-practice';
const DRAFT = 'ngm-practice:';

/** helped: solved after opening the solution. It counts, and the list says so honestly. */
export type PracticeStatus = 'tried' | 'solved' | 'helped';

/**
 * Practice progress, kept in this browser: the status of each challenge and exercise, and the
 * reader's latest code. Loaded after the first render, so the server HTML and the first browser render match.
 */
@Service()
export class PracticeStore {
  private readonly storage = inject(BrowserStorage);
  private readonly streak = inject(StreakStore);
  private readonly statuses = signal<Readonly<Record<string, PracticeStatus>>>({});

  /** Solved keys: a challenge is "counter", an exercise "topic/lesson/exercise". */
  private readonly solved = computed(() =>
    Object.entries(this.statuses())
      .filter(([, status]) => status !== 'tried')
      .map(([slug]) => slug),
  );
  readonly solvedCount = computed(() => this.solved().filter((slug) => !slug.includes('/')).length);
  readonly solvedExercises = computed(
    () => this.solved().filter((slug) => slug.includes('/')).length,
  );

  constructor() {
    afterNextRender(() => this.statuses.set(readStatuses(this.storage.get(KEY))));
  }

  statusOf = (slug: string): PracticeStatus | undefined => this.statuses()[slug];
  isSolved = (slug: string) => ['solved', 'helped'].includes(this.statusOf(slug) ?? '');

  /** Saves a status. A solved challenge stays solved. */
  mark(slug: string, status: PracticeStatus): void {
    if (status !== 'tried') this.streak.practised();
    if (this.isSolved(slug)) return;
    this.statuses.update((all) => ({ ...all, [slug]: status }));
    this.storage.set(KEY, JSON.stringify(this.statuses()));
  }

  draft = (slug: string) => this.storage.get(DRAFT + slug) || null;
  saveDraft = (slug: string, code: string) => this.storage.set(DRAFT + slug, code);
}

function readStatuses(raw: string | null): Record<string, PracticeStatus> {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, PracticeStatus] =>
        ['tried', 'solved', 'helped'].includes(entry[1] as string),
      ),
    );
  } catch {
    return {};
  }
}
