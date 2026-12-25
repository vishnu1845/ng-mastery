import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  makeStateKey,
  resource,
  signal,
  TransferState,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { loadAnswers } from '@core/interview/answers';
import { notFoundStatus } from '@core/seo/not-found-status';
import { parseChallenge } from '@practice/challenge-content';
import { CHALLENGES, findChallenge } from '@practice/challenge-list';
import { KIND_LABELS, LEVEL_LABELS } from '@practice/challenge-labels';
import { PracticeRun } from '@practice/engine/practice-run';
import { PracticeStore } from '@practice/practice-store';
import { Workbench } from '@practice/workbench/workbench';
import { CodeBlock } from '@shared/ui/code-block/code-block';
import { Markdown } from '@shared/ui/markdown/markdown';
import { Catalog } from '@topics/catalog';

/** One challenge: the task and its checks on the left, the editor and the running app on the right. */
@Component({
  imports: [RouterLink, NgIcon, Markdown, CodeBlock, Workbench],
  providers: [PracticeRun],
  selector: 'app-challenge-page',
  styleUrl: './challenge-page.scss',
  templateUrl: './challenge-page.html',
})
export default class ChallengePage {
  private readonly catalog = inject(Catalog);
  private readonly store = inject(PracticeStore);
  private readonly transfer = inject(TransferState);
  protected readonly state = inject(PracticeRun);
  protected readonly kinds = KIND_LABELS;
  protected readonly levels = LEVEL_LABELS;

  /** From the URL, /practice/:slug. */
  readonly slug = input.required<string>();

  protected readonly info = computed(() => findChallenge(this.slug()));
  protected readonly solved = computed(() => this.store.isSolved(this.slug()));
  protected readonly next = computed(() => {
    const index = CHALLENGES.findIndex((item) => item.slug === this.slug());
    return CHALLENGES[index + 1];
  });

  /** The lessons to read first, or to go back to when stuck. */
  protected readonly lessons = computed(() =>
    (this.info()?.lessons ?? []).flatMap((path) => {
      const entry = this.catalog.lessonPath.find((item) => item.url === `/${path}`);
      return entry ? [{ url: entry.url, title: entry.lesson.title }] : [];
    }),
  );

  // THE CONTENT: carried by the prerendered page, so nothing flashes while it loads again
  private readonly loaded = resource({
    params: () => this.info(),
    loader: async ({ params }) => {
      const [content, checks] = await Promise.all([params.content(), params.checks()]);
      this.transfer.set(stateKey(params.slug), content.default);
      return { markdown: content.default, checks: checks.default };
    },
  });
  protected readonly content = computed(() => {
    const markdown = this.loaded.value()?.markdown ?? this.transfer.get(stateKey(this.slug()), '');
    return markdown ? parseChallenge(markdown) : null;
  });

  // HINTS AND SOLUTION: closed again for every challenge
  protected readonly hintsShown = linkedSignal({ source: this.slug, computation: () => 0 });
  protected readonly solutionOpen = linkedSignal({ source: this.slug, computation: () => false });

  /** The interview question of the first lesson: build it, then say it. */
  protected readonly question = resource({
    params: () => (this.solved() ? this.info()?.lessons[0] : undefined),
    loader: async ({ params }) => {
      const [topicSlug, lessonSlug] = params.split('/');
      const topic = this.catalog.topics.find((item) => item.slug === topicSlug);
      const answers = topic ? await loadAnswers(topic) : [];
      return answers.find((answer) => answer.slug === lessonSlug);
    },
  });

  private readonly inBrowser = signal(false);

  constructor() {
    notFoundStatus(() => !this.info());

    // START: the starter, then the reader's saved code. Saved code waits for the first render,
    // so the server's HTML and the browser's first HTML are the same.
    afterNextRender(() => this.inBrowser.set(true));
    effect(() => {
      const content = this.content();
      const draft = this.inBrowser() ? this.store.draft(this.slug()) : null;
      if (content) untracked(() => this.state.code.set(draft ?? content.starter));
    });
    effect(() => this.state.checks.set(this.loaded.value()?.checks ?? null));

    // SAVE while typing
    effect(() => {
      const code = this.state.code();
      const slug = untracked(this.slug);
      const starter = untracked(this.content)?.starter;
      const saving = untracked(this.inBrowser);
      if (saving && starter !== undefined && code)
        this.store.saveDraft(slug, code === starter ? '' : code);
    });
  }

  protected afterRun(): void {
    const opened = this.solutionOpen();
    this.store.mark(this.slug(), this.state.solved() ? (opened ? 'helped' : 'solved') : 'tried');
  }

  protected reset(): void {
    this.state.code.set(this.content()?.starter ?? '');
  }

  protected useSolution(): void {
    this.state.code.set(this.content()?.solution ?? '');
  }
}

function stateKey(slug: string) {
  return makeStateKey<string>(`challenge-${slug}`);
}
