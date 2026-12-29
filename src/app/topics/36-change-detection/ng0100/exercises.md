# Fix: ExpressionChangedAfterItHasBeenChecked

The console shows NG0100: the text changes after Angular has already put it on the page. Fix it with a **signal**.

## Code

```ts
import { AfterViewInit, ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p>{{ status }}</p>`,
})
export class App implements AfterViewInit {
  status = 'Loading';

  ngAfterViewInit() {
    this.status = 'Ready';
  }
}
```

## Solution

```ts
import { AfterViewInit, ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<p>{{ status() }}</p>`,
})
export class App implements AfterViewInit {
  status = signal('Loading');

  ngAfterViewInit() {
    this.status.set('Ready');
  }
}
```

## Checks

- The page says "Ready" | wait for "Ready"
- There is no error in the console | wait 200 | no errors

## Hint

Setting a signal tells Angular to look once more. A plain field can't do that.

## Why

In development Angular checks every view twice, and complains when the second look differs. In production there is no error, only an **old** text on the page, which is worse. A signal schedules a new round, so the page ends up right.
