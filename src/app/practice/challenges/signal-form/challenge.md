## Task

Build a form the newest way, with **Signal Forms**. The model is a signal, and the rules are in the schema:

- Name is required: **What is your name?**
- Age must be at least 13: **You must be 13 or older**
- A message shows after the user has left the field. "Join" is disabled while the form is invalid, and a click shows **Welcome, …**

## Starter

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  template: `
    <p>
      <label for="name">Name</label>
      <input id="name" />
    </p>
    <p>
      <label for="age">Age</label>
      <input id="age" type="number" />
    </p>
    <button>Join</button>
    <p>{{ message() }}</p>
  `,
})
export class App {
  readonly user = signal({ name: '', age: 0 });
  readonly message = signal('');
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  template: `
    <p>
      <label for="name">Name</label>
      <input id="name" [formField]="userForm.name" />
      @if (userForm.name().touched()) {
        @for (error of userForm.name().errors(); track error.kind) {
          <span class="error">{{ error.message }}</span>
        }
      }
    </p>
    <p>
      <label for="age">Age</label>
      <input id="age" type="number" [formField]="userForm.age" />
      @if (userForm.age().touched()) {
        @for (error of userForm.age().errors(); track error.kind) {
          <span class="error">{{ error.message }}</span>
        }
      }
    </p>
    <button [disabled]="userForm().invalid()" (click)="message.set('Welcome, ' + user().name)">
      Join
    </button>
    <p>{{ message() }}</p>
  `,
})
export class App {
  readonly user = signal({ name: '', age: 0 });
  readonly message = signal('');

  readonly userForm = form(this.user, (path) => {
    required(path.name, { message: 'What is your name?' });
    min(path.age, 13, { message: 'You must be 13 or older' });
  });
}
```

## Hints

1. `form(this.user, (path) => { required(path.name, { message: '…' }); min(path.age, 13, { message: '…' }); })` creates the form from the model.
2. Connect an input with `[formField]="userForm.name"`, and add `FormField` to `imports`.
3. Call a field to get its state: `userForm.name().touched()`, `userForm.name().errors()`, and `userForm().invalid()` for the whole form.

## Why it works

The model signal **is** the form's value: there is no `patchValue`, and `user().name` is always up to date and typed. All rules sit in one schema function next to the model, so you read them in one place and can test them without a template.
