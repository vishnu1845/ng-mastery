# Fix: A button that needs a form it doesn't have

`<app-save>` works inside a `Form`, but alone it crashes with NG0201. Make the form **optional**: without one, the button says "Save alone".

## Code

```ts
import { Component, inject, Service } from '@angular/core';

@Service({ autoProvided: false })
export class Form {
  readonly name = 'profile';
}

@Component({
  selector: 'app-save',
  template: `<button>Save {{ form.name }}</button>`,
})
export class Save {
  protected readonly form = inject(Form);
}

@Component({
  selector: 'app-root',
  imports: [Save],
  template: `<app-save />`,
})
export class App {}
```

## Solution

```ts
import { Component, inject, Service } from '@angular/core';

@Service({ autoProvided: false })
export class Form {
  readonly name = 'profile';
}

@Component({
  selector: 'app-save',
  template: `<button>Save {{ form?.name ?? 'alone' }}</button>`,
})
export class Save {
  protected readonly form = inject(Form, { optional: true });
}

@Component({
  selector: 'app-root',
  imports: [Save],
  template: `<app-save />`,
})
export class App {}
```

## Checks

- Without a form it still works | see "Save alone" | no errors

## Hint

`inject()` takes options as its second argument. One of them turns "throw an error" into "give me null".

## Why

`{ optional: true }` returns `null` when nobody provides the service, and TypeScript then makes you handle it. The other options say **where** to look: `self`, `skipSelf` and `host`.
