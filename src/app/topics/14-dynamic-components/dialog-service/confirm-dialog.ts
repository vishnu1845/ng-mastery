import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';

/**
 * A confirm dialog. It knows nothing about where it lives: the DialogService puts it on <body>.
 * The native <dialog> with showModal() gives the backdrop, Escape and focus handling.
 */
@Component({
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog.scss',
  template: `
    <dialog #dialog aria-labelledby="confirm-title" (cancel)="answered.emit(false)">
      <h2 id="confirm-title">{{ title() }}</h2>
      <p>{{ message() }}</p>
      <div class="actions">
        <button type="button" class="btn-ghost" (click)="answered.emit(false)">Cancel</button>
        <button type="button" class="btn-primary" autofocus (click)="answered.emit(true)">
          Confirm
        </button>
      </div>
    </dialog>
  `,
})
export class ConfirmDialog {
  readonly title = input('');
  readonly message = input('');
  readonly answered = output<boolean>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // Opened after the first render, in the browser only
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
