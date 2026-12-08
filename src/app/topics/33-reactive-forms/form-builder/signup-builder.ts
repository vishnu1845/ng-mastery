import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// FORMBUILDER: the same FormGroup with less typing; .nonNullable makes reset() go back to the start values
@Component({
  selector: 'app-signup-builder',
  imports: [ReactiveFormsModule, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formGroup]="signup" class="form">
      <div class="field">
        <label for="fb-name">Name</label>
        <input id="fb-name" formControlName="name" />
      </div>
      <div class="field">
        <label for="fb-plan">Plan</label>
        <select id="fb-plan" formControlName="plan">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </select>
      </div>
      <div class="form-actions">
        <button type="button" class="btn" (click)="signup.reset()">signup.reset()</button>
      </div>
    </form>
    <pre class="live mono">signup.value: {{ signup.value | json }}</pre>
  `,
})
export class SignupBuilder {
  private readonly fb = inject(FormBuilder);

  readonly signup = this.fb.nonNullable.group({
    name: ['Naruto', [Validators.required, Validators.minLength(2)]],
    plan: 'free',
  });
}
