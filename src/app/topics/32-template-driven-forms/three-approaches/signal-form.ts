import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';

// SIGNAL FORMS (Angular 22): your signal is the model; form() adds state and validation around it
@Component({
  selector: 'app-signal-form',
  imports: [FormField, FormRoot, JsonPipe],
  template: `
    <form [formRoot]="signup" class="form">
      <div class="field">
        <label for="sf-email">Email</label>
        <input id="sf-email" type="email" [formField]="signup.email" />
      </div>
      <p class="mono muted value">value: {{ model() | json }} · valid: {{ signup().valid() }}</p>
    </form>
  `,
})
export class SignalForm {
  readonly model = signal({ email: '' });
  readonly signup = form(this.model, (path) => {
    required(path.email);
    email(path.email);
  });
}
