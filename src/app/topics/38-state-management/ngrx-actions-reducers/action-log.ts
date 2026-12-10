import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActionsSubject } from '@ngrx/store';

/** Shows every action the store receives, newest last. */
@Component({
  selector: 'app-action-log',
  template: `
    <ol class="log" data-testid="action-log">
      @for (type of types(); track $index) {
        <li>{{ type }}</li>
      } @empty {
        <li class="muted">No actions yet</li>
      }
    </ol>
  `,
  styleUrl: '../_shared/state-lesson.scss',
})
export class ActionLog {
  protected readonly types = signal<string[]>([]);

  constructor() {
    // ActionsSubject is the stream that dispatch() pushes into
    const sub = inject(ActionsSubject).subscribe((action) =>
      this.types.update((types) => [...types.slice(-7), action.type]),
    );
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }
}
