import { Component, computed, DestroyRef, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Answer, loadAnswer } from '@core/interview/answers';
import { FIRST_QUESTIONS } from '@core/interview/first-questions';
import { InterviewStore, type Mark } from '@core/interview/interview-store';
import type { LessonRef } from '@core/models/topic.model';
import { ProgressStore } from '@core/progress/progress-store';
import { PracticeStore } from '@practice/practice-store';
import { Markdown } from '@shared/ui/markdown/markdown';
import { clockOf } from '@shared/utils/clock';
import { shuffle } from '@shared/utils/shuffle';
import { Catalog } from '@topics/catalog';
import { AnswerRecorder } from './answer-recorder';

const QUESTIONS_PER_ROUND = 3;
/** Longer than this is too long for one spoken answer. */
const LONG_ANSWER = 60;
/** The coding part of a real interview is short too. */
const LONGEST_TASK = 12;

/**
 * Questions one at a time, with a clock. Two pages use it:
 * /interview/mock:   three questions, then one task to code; missed questions come first
 * /interview/review: every missed question that is due today
 */
@Component({
  imports: [RouterLink, Markdown, AnswerRecorder],
  selector: 'app-interview-round',
  styleUrls: ['./interview.scss', './interview-round.scss'],
  templateUrl: './interview-round.html',
})
export default class InterviewRound {
  private readonly catalog = inject(Catalog);
  private readonly practice = inject(PracticeStore);
  protected readonly store = inject(InterviewStore);
  protected readonly progress = inject(ProgressStore);

  /** From the route's data. */
  readonly mode = input.required<'mock' | 'review'>();

  // WHAT TO ASK
  protected readonly scope = signal('first');
  protected readonly parts = this.catalog.liveParts;
  protected readonly perRound = QUESTIONS_PER_ROUND;

  // THE ROUND
  protected readonly round = signal<readonly Answer[]>([]);
  protected readonly results = signal<readonly { mark: Mark; seconds: number }[]>([]);
  protected readonly starting = signal(false);
  protected readonly open = signal(false);

  protected readonly current = computed(() => this.round()[this.results().length]);
  protected readonly finished = computed(() => this.round().length > 0 && !this.current());
  protected readonly known = computed(
    () => this.results().filter(({ mark }) => mark === 'knew').length,
  );

  /** One short challenge, not solved yet if possible. */
  protected readonly task = resource({
    params: () => (this.mode() === 'mock' && this.finished() ? this.round() : undefined),
    loader: async () => {
      const { CHALLENGES } = await import('@practice/challenge-list');
      const short = shuffle(CHALLENGES.filter(({ minutes }) => minutes <= LONGEST_TASK));
      return short.find(({ slug }) => !this.practice.isSolved(slug)) ?? short[0];
    },
  });

  // THE CLOCK counts up until the answer is opened
  protected readonly clock = clockOf;
  protected readonly seconds = signal(0);
  protected readonly isLong = computed(() => this.seconds() > LONG_ANSWER);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  protected async start(): Promise<void> {
    this.starting.set(true);
    const lessons = this.mode() === 'review' ? this.dueLessons() : this.pickLessons();
    this.round.set(
      await Promise.all(lessons.map(({ topic, lesson }) => loadAnswer(topic, lesson))),
    );
    this.results.set([]);
    this.starting.set(false);
    this.ask();
  }

  /** The answer is on the screen: stop the clock. */
  protected reveal(): void {
    clearInterval(this.timer);
    this.open.set(true);
  }

  protected mark(answer: Answer, mark: Mark): void {
    this.store.answer(answer.key, mark);
    this.results.update((all) => [...all, { mark, seconds: this.seconds() }]);
    if (this.current()) this.ask();
  }

  private ask(): void {
    this.open.set(false);
    this.seconds.set(0);
    clearInterval(this.timer);
    this.timer = setInterval(() => this.seconds.update((seconds) => seconds + 1), 1000);
  }

  private dueLessons(): LessonRef[] {
    return this.store.due().flatMap((key) => this.catalog.lessonPath.find(is(key)) ?? []);
  }

  /** Due ones first, then questions not known yet. Asked in the order of the syllabus. */
  private pickLessons(): LessonRef[] {
    const inScope = shuffle(this.catalog.lessonPath.filter((entry) => this.isInScope(entry)));
    const isKnown = (entry: LessonRef) => this.store.markOf(keyOf(entry)) === 'knew';
    const wanted = [
      ...this.dueLessons(),
      ...inScope.filter((entry) => !isKnown(entry)),
      ...inScope.filter(isKnown),
    ];
    const picked = new Set([...new Set(wanted)].slice(0, QUESTIONS_PER_ROUND));
    return this.catalog.lessonPath.filter((entry) => picked.has(entry));
  }

  private isInScope(entry: LessonRef): boolean {
    const scope = this.scope();
    if (scope === 'first') return FIRST_QUESTIONS.has(keyOf(entry));
    if (scope === 'done') return this.progress.isDone(entry.topic.slug, entry.lesson.slug);
    return scope === 'all' || entry.topic.part === scope;
  }
}

const keyOf = ({ topic, lesson }: LessonRef) => `${topic.slug}/${lesson.slug}`;
const is = (key: string) => (entry: LessonRef) => keyOf(entry) === key;
