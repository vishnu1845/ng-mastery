import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { FieldErrors } from '@shared/forms/field-errors';

export type ShowWhen = 'always' | 'dirty' | 'touched' | 'touched or submitted';

// A REAL SIGNUP FORM: messages under each field, shown at the right moment, read by screen readers
@Component({
  selector: 'app-signup-form',
  imports: [FormsModule, FieldErrors],
  templateUrl: './signup-form.html',
})
export class SignupForm {
  readonly showWhen = input<ShowWhen>('touched or submitted');
  readonly ngForm = viewChild.required(NgForm);
  private readonly formElement = viewChild.required<ElementRef<HTMLFormElement>>('formElement');
  protected readonly created = signal('');

  // WHEN TO SHOW: only for invalid fields, and only once the user had a fair chance
  show(field: NgModel): boolean {
    if (!field.invalid) return false;
    switch (this.showWhen()) {
      case 'always':
        return true;
      case 'dirty':
        return !!field.dirty;
      case 'touched':
        return !!field.touched;
      default:
        return !!field.touched || this.ngForm().submitted;
    }
  }

  // SUBMIT: invalid → move focus to the first field to fix; valid → do the work
  create(): void {
    const form = this.ngForm();
    if (form.invalid) {
      this.formElement().nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus();
      return;
    }
    this.created.set(`Account created for ${form.value.name}.`);
  }

  clear(): void {
    this.created.set('');
  }
}
