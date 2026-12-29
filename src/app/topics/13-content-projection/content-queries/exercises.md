# Write: Count the tabs from outside

The parent writes the `<app-tab>` elements between the tags of `<app-tabs>`. Let `Tabs` say how many there are.

## Code

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-tab', template: `<ng-content />` })
export class Tab {}

@Component({
  selector: 'app-tabs',
  template: `
    <p>Tabs: ?</p>
    <ng-content />
  `,
})
export class Tabs {
  // find every Tab
}

@Component({
  selector: 'app-root',
  imports: [Tabs, Tab],
  template: `
    <app-tabs>
      <app-tab>One</app-tab>
      <app-tab>Two</app-tab>
      <app-tab>Three</app-tab>
    </app-tabs>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, contentChildren } from '@angular/core';

@Component({ selector: 'app-tab', template: `<ng-content />` })
export class Tab {}

@Component({
  selector: 'app-tabs',
  template: `
    <p>Tabs: {{ tabs().length }}</p>
    <ng-content />
  `,
})
export class Tabs {
  protected readonly tabs = contentChildren(Tab);
}

@Component({
  selector: 'app-root',
  imports: [Tabs, Tab],
  template: `
    <app-tabs>
      <app-tab>One</app-tab>
      <app-tab>Two</app-tab>
      <app-tab>Three</app-tab>
    </app-tabs>
  `,
})
export class App {}
```

## Checks

- It counts the tabs of the parent | see "Tabs: 3"
- The number is not typed in | code has "tabs().length"

## Hint

The tabs are in the parent's template, so they are **content**, not view: `contentChildren(Tab)`.

## Why

`viewChildren()` looks in the component's own template, `contentChildren()` looks at what stands between its tags. Both give a signal that follows when a tab comes or goes.
