import {
  Component,
  computed,
  inject,
  input,
  makeStateKey,
  resource,
  signal,
  TransferState,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Answer, loadAnswers } from '@core/interview/answers';
import { InterviewStore, Mark } from '@core/interview/interview-store';
import { Markdown } from '@shared/ui/markdown/markdown';
import { Catalog, topicNumber } from '@topics/catalog';
import { AnswerRecorder } from './answer-recorder';
import { notFoundStatus } from '@core/seo/not-found-status';

type Filter = 'all' | 'revise' | 'new';

/**
 * One topic's interview questions: each lesson title is the question and its "Say it like this"
 * is the model answer, hidden until opened. "Practice" shows one card at a time, shuffled.
 */
@Component({
  imports: [RouterLink, Markdown, AnswerRecorder],
  selector: 'app-interview-topic',
  styleUrl: './interview.scss',
  templateUrl: './interview-topic.html',
})
export default class InterviewTopic {
  private readonly catalog = inject(Catalog);
  private readonly transfer = inject(TransferState);
  protected readonly store = inject(InterviewStore);

  /** From the URL, /interview/:topic (bound by withComponentInputBinding). */
  readonly topic = input.required<string>();

  protected readonly entry = computed(() =>
    this.catalog.topics.find((item) => item.slug === this.topic() && item.lessons.length),
  );
  constructor() {
    notFoundStatus(() => !this.entry());
  }

  protected readonly number = computed(() => {
    const topic = this.entry();
    return topic ? topicNumber(topic) : '';
  });

  // THE ANSWERS: the prerendered page carries them (TransferState), so the browser has them on its
  // first render and the list doesn't empty out while the notes load again after hydration
  private readonly loaded = resource({
    params: () => this.entry(),
    loader: async ({ params }) => {
      const answers = await loadAnswers(params);
      this.transfer.set(stateKey(params.slug), answers);
      return answers;
    },
  });

  protected readonly answers = computed(() => {
    const topic = this.entry();
    return this.loaded.value() ?? (topic ? this.transfer.get(stateKey(topic.slug), null) : null);
  });
  protected readonly loading = computed(() => !this.answers() && this.loaded.isLoading());

  protected readonly filter = signal<Filter>('all');
  protected readonly filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'revise', label: 'To revise' },
    { id: 'new', label: 'Not tried' },
  ];

  protected readonly visible = computed(() =>
    (this.answers() ?? []).filter((answer) => this.matches(answer, this.filter())),
  );

  protected readonly tally = computed(() => {
    const total = this.answers()?.length ?? 0;
    const { knew, revise } = this.store.tally(this.topic());
    return { knew, revise, fresh: total - knew - revise };
  });

  // PRACTICE: one card at a time, in a shuffled order
  protected readonly deck = signal<Answer[] | null>(null);
  protected readonly position = signal(0);
  protected readonly card = computed(() => this.deck()?.[this.position()]);

  protected startPractice(): void {
    this.deck.set(shuffle(this.visible()));
    this.position.set(0);
  }

  protected stopPractice(): void {
    this.deck.set(null);
  }

  /** Marks the card and moves on to the next one. */
  protected answerCard(answer: Answer, mark: Mark): void {
    if (this.store.markOf(answer.key) !== mark) this.store.toggle(answer.key, mark);
    this.position.update((index) => index + 1);
  }

  private matches(answer: Answer, filter: Filter): boolean {
    const mark = this.store.markOf(answer.key);
    return filter === 'all' || (filter === 'revise' ? mark === 'revise' : !mark);
  }
}

function stateKey(topicSlug: string) {
  return makeStateKey<Answer[]>(`interview-${topicSlug}`);
}

/** A shuffled copy (Fisher–Yates). */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}
