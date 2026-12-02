import { Component, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { StateTable } from '../_shared/state-table';

// ONE FIELD, ALL ITS STATES: watch which ones change, and which ones never change back
@Component({
  selector: 'app-states-form',
  styleUrl: '../_shared/form-parts.scss',
  imports: [FormsModule, StateTable],
  template: `
    <form #f="ngForm" class="form">
      <div class="field">
        <label for="st-name">Name (required, at least 3 characters)</label>
        <input
          id="st-name"
          name="name"
          [(ngModel)]="name"
          [disabled]="off()"
          required
          minlength="3"
          #field="ngModel"
        />
      </div>
      <div class="form-actions">
        <button type="submit" class="btn">Submit</button>
        <button type="button" class="btn" (click)="name.set('Ravi')">name.set('Ravi')</button>
        <button type="button" class="btn" (click)="off.set(!off())">
          {{ off() ? 'Enable' : 'Disable' }}
        </button>
        <button type="button" class="btn" (click)="field.control.markAsPristine()">
          markAsPristine()
        </button>
        <button type="button" class="btn" (click)="field.control.markAsUntouched()">
          markAsUntouched()
        </button>
      </div>
    </form>
    <p class="note">The field (name.control):</p>
    <app-state-table class="field-states" [control]="field.control" />
    <p class="note">The form (f.form):</p>
    <app-state-table class="form-states" [control]="f.form" [form]="f" />
  `,
})
export class StatesForm {
  readonly name = signal('');
  readonly off = signal(false);
  readonly ngForm = viewChild.required(NgForm);
  readonly field = viewChild.required(NgModel);
}
