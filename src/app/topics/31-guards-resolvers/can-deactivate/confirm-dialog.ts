import { Service, signal } from '@angular/core';

/** An in-page "are you sure?" that a guard can wait for. (window.confirm would freeze the page.) */
@Service()
export class ConfirmDialog {
  readonly question = signal<string | null>(null);
  private answer: ((yes: boolean) => void) | null = null;

  ask(question: string): Promise<boolean> {
    this.question.set(question);
    return new Promise((resolve) => (this.answer = resolve));
  }

  reply(yes: boolean): void {
    this.answer?.(yes);
    this.answer = null;
    this.question.set(null);
  }
}
