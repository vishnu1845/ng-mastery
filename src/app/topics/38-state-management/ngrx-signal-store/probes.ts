import { Component, inject } from '@angular/core';
import { signalStore, withHooks, withState } from '@ngrx/signals';

/** What the hooks saw, for the demo. */
export const hookLog: string[] = [];

/** No providedIn: each component that lists it in providers gets its own copy. */
export const DraftStore = signalStore(
  withState({ text: '' }),
  withHooks({
    onInit: () => hookLog.push('onInit'),
    onDestroy: () => hookLog.push('onDestroy'),
  }),
);

@Component({ selector: 'app-draft-editor', providers: [DraftStore], template: '' })
export class DraftEditor {
  readonly draft = inject(DraftStore);
}
