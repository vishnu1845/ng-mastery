import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { CodeBlock } from '@shared/ui/code-block/code-block';
import { Markdown } from '@shared/ui/markdown/markdown';
import { CheckList } from '../check-list/check-list';
import { PracticeRun } from '../engine/practice-run';
import { InlineCode } from '../inline-code';
import { PracticeStore } from '../practice-store';
import { Workbench } from '../workbench/workbench';
import type { Exercise, ExerciseKind } from './exercise.model';

const KIND_LABELS: Record<ExerciseKind, string> = {
  write: 'Write it',
  fix: 'Fix it',
  predict: 'Predict',
};

/**
 * One exercise. The editor and the compiler load only when the reader starts it, so reading a
 * lesson stays light.
 */
@Component({
  imports: [NgIcon, CodeBlock, Markdown, CheckList, InlineCode, Workbench],
  providers: [PracticeRun],
  selector: 'app-exercise-card',
  styleUrl: './exercise-card.scss',
  templateUrl: './exercise-card.html',
})
export class ExerciseCard {
  private readonly store = inject(PracticeStore);
  protected readonly state = inject(PracticeRun);
  protected readonly kinds = KIND_LABELS;

  readonly exercise = input.required<Exercise>();
  /** topic/lesson/exercise: the key of its progress and its saved code. */
  readonly id = input.required<string>();

  protected readonly started = signal(false);
  protected readonly hintOpen = signal(false);
  protected readonly solutionOpen = signal(false);
  protected readonly solved = computed(() => this.store.isSolved(this.id()));

  constructor() {
    // SAVE while typing
    effect(() => {
      const code = this.state.code();
      const { starter, id } = untracked(() => ({ starter: this.exercise().code, id: this.id() }));
      if (untracked(this.started)) this.store.saveDraft(id, code === starter ? '' : code);
    });
  }

  /** Opens the editor with the reader's saved code. */
  protected start(): void {
    const { kind, code, checks, api } = this.exercise();
    this.state.code.set(this.store.draft(this.id()) ?? code);
    // A prediction has nothing to pass: the reader runs it and looks
    this.state.checks.set({ checks: kind === 'predict' ? [] : checks, api });
    this.started.set(true);
  }

  protected afterRun(): void {
    if (this.exercise().kind === 'predict') return;
    const status = this.solutionOpen() ? 'helped' : 'solved';
    this.store.mark(this.id(), this.state.solved() ? status : 'tried');
  }

  protected reset(): void {
    this.state.code.set(this.exercise().code);
  }

  // PREDICT: a wrong answer is crossed out, and the reader looks again
  protected readonly answers = computed(() => this.exercise().answers ?? []);
  protected readonly picked = signal<readonly number[]>([]);
  protected readonly foundIt = computed(() =>
    this.picked().some((index) => this.answers()[index]?.right),
  );

  protected pick(index: number): void {
    this.picked.update((all) => [...all, index]);
    const firstTry = this.picked().length === 1;
    this.store.mark(this.id(), this.foundIt() ? (firstTry ? 'solved' : 'helped') : 'tried');
  }
}
