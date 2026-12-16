import { inject, Service, signal } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';

/** A page that can tell whether leaving now would lose work. */
export interface LeavesSafely {
  hasUnsavedChanges(): boolean;
}

/**
 * Asks "leave anyway?" in the page itself. window.confirm() would work too, but it blocks the
 * whole tab and cannot be styled or tested.
 */
@Service()
export class ConfirmLeave {
  readonly question = signal<string | null>(null);
  private answer?: (leave: boolean) => void;

  ask(question: string): Promise<boolean> {
    this.answer?.(false); // a second navigation replaces a question still open
    this.question.set(question);
    return new Promise((resolve) => (this.answer = resolve));
  }

  reply(leave: boolean): void {
    this.question.set(null);
    this.answer?.(leave);
    this.answer = undefined;
  }
}

/** Leaving with unsaved changes needs a yes. */
export const unsavedChangesGuard: CanDeactivateFn<LeavesSafely> = (page) =>
  !page.hasUnsavedChanges() ||
  inject(ConfirmLeave).ask('You have unsaved changes. Leave this page anyway?');
