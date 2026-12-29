# Fix: The field the form doesn't know

"Send" logs an empty object. The form never hears about the input, because one attribute is missing.

## Code

```ts
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <form #form="ngForm" (ngSubmit)="send(form)">
      <label>City <input name="city" /></label>
      <button>Send</button>
    </form>
  `,
})
export class App {
  send(form: NgForm) {
    console.log(form.value);
  }
}
```

## Solution

```ts
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <form #form="ngForm" (ngSubmit)="send(form)">
      <label>City <input name="city" ngModel /></label>
      <button>Send</button>
    </form>
  `,
})
export class App {
  send(form: NgForm) {
    console.log(form.value);
  }
}
```

## Checks

- The form sends the city | type "Osaka" in "City" | click "Send" | log '{"city":"Osaka"}'

## Hint

A plain `<input>` is only HTML. One directive registers it with the form, under its `name`.

## Why

`ngForm` collects only the fields that carry `ngModel`, and the key in `form.value` is the `name`. You don't need a binding for that: `ngModel` alone is enough.
