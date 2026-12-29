# Write: A login form in the class

Build `form` with two controls, `email` and `password`, both starting empty. Connect it to the template, and log its value on "Log in".

## Code

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="login()">
      <label>Email <input /></label>
      <label>Password <input type="password" /></label>
      <button>Log in</button>
    </form>
  `,
})
export class App {
  form = new FormGroup({});

  login() {
    console.log(this.form.value);
  }
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="login()">
      <label>Email <input formControlName="email" /></label>
      <label>Password <input type="password" formControlName="password" /></label>
      <button>Log in</button>
    </form>
  `,
})
export class App {
  form = new FormGroup({
    email: new FormControl(''),
    password: new FormControl(''),
  });

  login() {
    console.log(this.form.value);
  }
}
```

## Checks

- The form holds both values | type "bulma@capsule.jp" in "Email" | type "secret" in "Password" | click "Log in" | log '{"email":"bulma@capsule.jp","password":"secret"}'

## Hint

One `new FormControl('')` per field, inside the `FormGroup`. In the template, `formControlName="email"` finds it by its name.

## Why

In reactive forms the **class** owns the form, and the template only points at it. So you can test it, change it and read it without the page.
