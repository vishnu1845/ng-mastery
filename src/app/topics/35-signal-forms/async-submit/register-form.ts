import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { User } from '@core/mock-api/mock-data';
import {
  debounce,
  email,
  form,
  FormField,
  FormRoot,
  required,
  validateHttp,
} from '@angular/forms/signals';
import { FieldErrors } from '@shared/forms/field-errors';
import { firstValueFrom } from 'rxjs';

export interface Registration {
  name: string;
  email: string;
}

// ASYNC VALIDATION + SUBMIT: the server checks the name; the submit action can return field errors
@Component({
  selector: 'app-register-form',
  imports: [FormField, FormRoot, FieldErrors],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  templateUrl: './register-form.html',
})
export class RegisterForm {
  private readonly http = inject(HttpClient);
  readonly model = signal<Registration>({ name: '', email: '' });
  readonly emailTaken = signal(false);
  readonly saved = signal('');
  readonly actionCalls = signal(0);

  readonly register = form(
    this.model,
    (path) => {
      required(path.name);
      debounce(path.name, 300); // the model (and the check) waits for a 300 ms pause
      validateHttp(path.name, {
        request: ({ value }) =>
          value() ? `api/users?name=${encodeURIComponent(value())}` : undefined,
        onSuccess: (users: User[]) =>
          users.length ? { kind: 'taken', message: 'That name is taken.' } : undefined,
        onError: () => ({ kind: 'checkFailed', message: "Couldn't check the name. Try again." }),
      });
      required(path.email);
      email(path.email);
    },
    {
      // SUBMIT: runs only when the form is valid; returned errors land on fields
      submission: {
        action: async (field) => {
          this.actionCalls.update((n) => n + 1);
          const fail = this.emailTaken() ? '?fail=409' : '';
          try {
            const user = await firstValueFrom(
              this.http.post<User>(`api/users${fail}`, field().value()),
            );
            this.saved.set(`Registered ${user.name} (id ${user.id}).`);
            return undefined;
          } catch (error) {
            if ((error as HttpErrorResponse).status === 409) {
              return {
                kind: 'server',
                message: 'That email is already registered.',
                fieldTree: field.email,
              };
            }
            return { kind: 'server', message: "Couldn't register. Try again." };
          }
        },
      },
    },
  );
}
