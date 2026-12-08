import { Component, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { FieldStates } from './field-states';

// FIELD STATE: every field (and the root) is a function that returns its state signals
@Component({
  selector: 'app-contact-form',
  imports: [FormField, FormRoot, FieldStates],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formRoot]="contact" class="form">
      <div class="field">
        <label for="fs-email">Email (required, email)</label>
        <input id="fs-email" type="email" [formField]="contact.email" />
      </div>
      <div class="field">
        <label for="fs-name">Name</label>
        <input id="fs-name" [formField]="contact.name" />
      </div>
      <div class="form-actions">
        <button type="button" class="btn" (click)="contact().markAsTouched()">
          contact().markAsTouched()
        </button>
        <button type="button" class="btn" (click)="contact().reset()">contact().reset()</button>
        <button type="button" class="btn" (click)="contact.email().focusBoundControl()">
          email().focusBoundControl()
        </button>
      </div>
    </form>
    <p class="note">contact.email():</p>
    <app-field-states [field]="contact.email" />
    <p class="note">contact() (the root):</p>
    <app-field-states [field]="contact" />
  `,
})
export class ContactForm {
  readonly model = signal({ email: '', name: 'Naruto' });
  readonly contact = form(this.model, (path) => {
    required(path.email);
    email(path.email);
  });
}
