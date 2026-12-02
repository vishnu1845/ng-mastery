import { Component, computed, inject, signal } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmDialog } from './confirm-dialog';

/** Any page that can tell whether it has unsaved changes. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/** Leaving with unsaved changes? Ask first. The guard gets the page component itself. */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (page) =>
  !page.hasUnsavedChanges() || inject(ConfirmDialog).ask('Leave without saving your note?');

/** A note editor. Typing makes it "dirty" until you save. */
@Component({
  selector: 'app-editor-page',
  template: `
    <h4 class="page-name">Editor</h4>
    <textarea
      aria-label="Note"
      rows="3"
      [value]="draft()"
      (input)="draft.set($any($event.target).value)"
    ></textarea>
    <div class="actions">
      <button type="button" class="btn-ghost save" (click)="saved.set(draft())">Save</button>
      <span class="mono dirty">{{ hasUnsavedChanges() ? 'unsaved changes' : 'saved' }}</span>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--space-2);
    }
    textarea {
      width: 100%;
    }
  `,
})
export class EditorPage implements HasUnsavedChanges {
  protected readonly draft = signal('');
  protected readonly saved = signal('');
  readonly hasUnsavedChanges = computed(() => this.draft() !== this.saved());
}
