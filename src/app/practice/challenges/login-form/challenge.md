## Task

Finish the form with **template-driven** validation:

- Email is required and must be an email. Password is required, with at least 6 characters.
- Show **Enter a valid email** and **At least 6 characters**, but only after the user has left that field.
- "Log in" is disabled while the form is invalid. A click shows **Welcome, …** with the email.

## Starter

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <form>
      <p>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" />
      </p>
      <p>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" />
      </p>
      <button>Log in</button>
    </form>
    <p>{{ message() }}</p>
  `,
})
export class App {
  readonly message = signal('');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <form #form="ngForm" (ngSubmit)="message.set('Welcome, ' + email())">
      <p>
        <label for="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          [(ngModel)]="email"
          #mail="ngModel"
          required
          email
        />
        @if (mail.invalid && mail.touched) {
          <span class="error">Enter a valid email</span>
        }
      </p>
      <p>
        <label for="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          [(ngModel)]="password"
          #pass="ngModel"
          required
          minlength="6"
        />
        @if (pass.invalid && pass.touched) {
          <span class="error">At least 6 characters</span>
        }
      </p>
      <button [disabled]="form.invalid">Log in</button>
    </form>
    <p>{{ message() }}</p>
  `,
})
export class App {
  readonly email = signal('');
  readonly password = signal('');
  readonly message = signal('');
}
```

## Hints

1. Each input needs a `name` and `[(ngModel)]`. The rules are plain attributes: `required`, `email`, `minlength="6"`.
2. `#mail="ngModel"` gives you the field's state: `mail.invalid && mail.touched`.
3. `#form="ngForm"` gives you the whole form: `[disabled]="form.invalid"`. `(ngSubmit)` on the form handles the click and the Enter key.

## Why it works

In a template-driven form Angular builds the form model from the template. `touched` means the user has left the field, so messages appear at the right moment and not while somebody is still typing. For bigger or dynamic forms, reactive forms or Signal Forms are easier to test.
