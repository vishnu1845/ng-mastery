## Task

`Panel` should wrap **any** content. The parent decides what goes in the header, the body and the footer. When there is no footer, show "No actions" there.

## Starter

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `
    <section class="card">
      <header></header>
      <div class="body"></div>
      <footer></footer>
    </section>
  `,
})
export class Panel {}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: `
    <app-panel>
      <h2 panel-title>Mission</h2>
      <p>Bring the cat back.</p>
      <button panel-footer>Accept</button>
    </app-panel>

    <app-panel>
      <h2 panel-title>Rest day</h2>
      <p>Eat ramen.</p>
    </app-panel>
  `,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `
    <section class="card">
      <header><ng-content select="[panel-title]" /></header>
      <div class="body"><ng-content /></div>
      <footer><ng-content select="[panel-footer]">No actions</ng-content></footer>
    </section>
  `,
})
export class Panel {}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: `
    <app-panel>
      <h2 panel-title>Mission</h2>
      <p>Bring the cat back.</p>
      <button panel-footer>Accept</button>
    </app-panel>

    <app-panel>
      <h2 panel-title>Rest day</h2>
      <p>Eat ramen.</p>
    </app-panel>
  `,
})
export class App {}
```

## Hints

1. `<ng-content select="[panel-title]" />` takes the elements with that attribute.
2. An `<ng-content />` without `select` takes everything that no other slot took.
3. Text between `<ng-content …>` and `</ng-content>` is the fallback, shown when nothing matches.

## Why it works

`<ng-content>` moves the parent's elements into the child's layout. The parent still owns them: its data, its styles, its clicks. That is what makes cards, dialogs and tabs reusable without an input for every detail.
