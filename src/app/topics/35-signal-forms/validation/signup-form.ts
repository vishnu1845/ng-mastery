import { Component, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { FieldErrors } from '@shared/forms/field-errors';

// THE BUILT-IN RULES: one schema function lists them all, next to the fields they guard
@Component({
  selector: 'app-signup-form',
  imports: [FormField, FormRoot, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  templateUrl: './signup-form.html',
})
export class SignupForm {
  readonly model = signal({ username: '', email: '', age: 17, code: '' });

  readonly signup = form(this.model, (path) => {
    required(path.username, { message: 'Pick a username.' });
    minLength(path.username, 3);
    maxLength(path.username, 12);
    required(path.email);
    email(path.email, { message: 'Enter a valid email address.' });
    min(path.age, 18, { message: 'You must be 18 or older.' });
    max(path.age, 120);
    pattern(path.code, /^[A-Z]{3}$/, { message: 'Three capital letters, like ABC.' });
  });
}
