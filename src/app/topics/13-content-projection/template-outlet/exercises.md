# Write: The parent draws every row

`List` loops over the names, but each parent wants another look. Let the parent pass a template, and use it for every name.

## Code

```ts
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-list',
  imports: [NgTemplateOutlet],
  template: `
    @for (name of names; track name) {
      <li>{{ name }}</li>
    }
  `,
})
export class List {
  readonly row = input.required<TemplateRef<unknown>>();
  names = ['Zoro', 'Nami'];
}

@Component({
  selector: 'app-root',
  imports: [List],
  template: `
    <ng-template #big let-name>
      <strong>{{ name }}!</strong>
    </ng-template>
    <app-list [row]="big" />
  `,
})
export class App {}
```

## Solution

```ts
import { NgTemplateOutlet } from '@angular/common';
import { Component, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-list',
  imports: [NgTemplateOutlet],
  template: `
    @for (name of names; track name) {
      <li>
        <ng-container [ngTemplateOutlet]="row()" [ngTemplateOutletContext]="{ $implicit: name }" />
      </li>
    }
  `,
})
export class List {
  readonly row = input.required<TemplateRef<unknown>>();
  names = ['Zoro', 'Nami'];
}

@Component({
  selector: 'app-root',
  imports: [List],
  template: `
    <ng-template #big let-name>
      <strong>{{ name }}!</strong>
    </ng-template>
    <app-list [row]="big" />
  `,
})
export class App {}
```

## Checks

- Every name is drawn with the parent's template | see "Zoro!" | see "Nami!" | 2 of "li strong"

## Hint

`[ngTemplateOutlet]="row()"` stamps the template. Its context `{ $implicit: name }` is what `let-name` receives.

## Why

`<ng-content>` can show the parent's content only once. A template can be stamped as often as you like, and each stamp gets its own data. Table and list libraries work this way.
