# Fix: The button that forgot it is a button

`<app-primary>` looks like a button, but it is a plain element: no keyboard focus, no form submit. Change the **selector**, so the component sits on a real `<button>`.

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-primary',
  template: `★ <ng-content />`,
})
export class PrimaryButton {}

@Component({
  selector: 'app-root',
  imports: [PrimaryButton],
  template: `<app-primary>Save</app-primary>`,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'button[appPrimary]',
  template: `★ <ng-content />`,
})
export class PrimaryButton {}

@Component({
  selector: 'app-root',
  imports: [PrimaryButton],
  template: `<button appPrimary>Save</button>`,
})
export class App {}
```

## Checks

- There is a real button with your component on it | 1 of "button[appPrimary]" | see "★ Save"
- The old element is gone | 0 of "app-primary"

## Hint

A selector can be an attribute: `button[appPrimary]` matches `<button appPrimary>`. Change the selector and the template that uses it.

## Why

With an attribute selector the component becomes the button instead of standing around it. The browser gives you focus, Enter, Space and form submit for free. Angular Material does the same with `<button matButton>`.
