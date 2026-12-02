import { JsonPipe } from '@angular/common';
import { Component, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

// THE BUILT-IN VALIDATORS: plain HTML attributes; FormsModule turns each into an Angular validator
@Component({
  selector: 'app-validator-playground',
  imports: [FormsModule, JsonPipe],
  templateUrl: './validator-playground.html',
  styles: `
    .rows {
      display: grid;
      gap: var(--space-3);
    }
    .row {
      display: grid;
      gap: var(--space-1);
    }
    .row label {
      font-size: var(--fs-xs);
    }
    .errors {
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
  `,
})
export class ValidatorPlayground {
  readonly ngForm = viewChild.required(NgForm);

  /** The errors of one control, as the template and the measurements show them. */
  errorsOf(name: string): string {
    return JSON.stringify(this.ngForm().form.get(name)?.errors ?? null);
  }
}
