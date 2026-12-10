import { Component, computed, signal } from '@angular/core';

interface Question {
  ask: string;
  /** The answer when the reader says yes. */
  pick: string;
  why: string;
}

/** Ask in this order; the first "yes" decides. */
const QUESTIONS: Question[] = [
  {
    ask: 'Should it survive a reload, or be shareable as a link (filters, sort, page)?',
    pick: 'The URL: query parameters',
    why: 'The router already stores it, and Back/Forward work for free.',
  },
  {
    ask: 'Does it come from the server (lists, details)?',
    pick: 'httpResource or resource(), shared in a service when several components need it',
    why: 'It is a copy of server data: loading, error and reload matter more than a store.',
  },
  {
    ask: 'Does only one component (and its children) use it?',
    pick: 'A signal in the component',
    why: 'No service, no library. It is destroyed with the component, which is usually right.',
  },
  {
    ask: 'Is it a big app with many teams, where every change must be logged and replayable?',
    pick: 'NgRx Store (actions, reducers, selectors, effects)',
    why: 'Strict one-way flow, an action log, DevTools time travel. More code per feature.',
  },
  {
    ask: 'Is it shared, with many derived values, async loading and lifecycle hooks?',
    pick: 'NgRx SignalStore',
    why: 'Structure without actions: state, computed, methods and rxMethod in one place.',
  },
];

const DEFAULT = {
  pick: 'A service with signals',
  why: 'Shared and simple: a private signal, read-only views, a few methods. No library.',
};

/** A tiny decision helper: yes/no questions, the first yes picks the tool. */
@Component({
  selector: 'app-state-picker',
  template: `
    @if (answer(); as answer) {
      <p class="line">
        Use: <strong data-testid="pick">{{ answer.pick }}</strong>
      </p>
      <p class="line muted">{{ answer.why }}</p>
      <button type="button" class="btn-ghost" (click)="step.set(0)">Start again</button>
    } @else {
      <p class="line" data-testid="question">{{ question().ask }}</p>
      <div class="row">
        <button type="button" class="btn-ghost" (click)="yes()">Yes</button>
        <button type="button" class="btn-ghost" (click)="step.set(step() + 1)">No</button>
      </div>
      <p class="line muted">Question {{ step() + 1 }} of {{ total }}</p>
    }
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class StatePicker {
  protected readonly step = signal(0);
  private readonly picked = signal<Question | null>(null);
  protected readonly total = QUESTIONS.length;

  protected readonly question = computed(() => QUESTIONS[this.step()]);
  protected readonly answer = computed(() =>
    this.step() >= QUESTIONS.length ? DEFAULT : this.step() < 0 ? this.picked() : null,
  );

  protected yes(): void {
    this.picked.set(this.question());
    this.step.set(-1);
  }
}
