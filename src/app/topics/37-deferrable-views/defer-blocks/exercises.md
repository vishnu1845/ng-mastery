# Write: Load the chart on demand

The chart is big, and few people open it. Put it behind `@defer`, so it loads when the reader clicks "Show chart". Until then, show that button.

## Code

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-chart', template: `<p>A very big chart</p>` })
export class Chart {}

@Component({
  selector: 'app-root',
  imports: [Chart],
  template: `<app-chart />`,
})
export class App {}
```

## Solution

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-chart', template: `<p>A very big chart</p>` })
export class Chart {}

@Component({
  selector: 'app-root',
  imports: [Chart],
  template: `
    @defer (on interaction) {
      <app-chart />
    } @placeholder {
      <button>Show chart</button>
    }
  `,
})
export class App {}
```

## Checks

- First only the button | see "Show chart" | don't see "big chart"
- The click loads the chart | click "Show chart" | wait for "A very big chart" | 0 of "button"

## Hint

`@defer (on …) { … } @placeholder { … }`. The trigger for a click is called `interaction`.

## Why

The build puts the chart into its own file, and the browser gets it only at the click. Without `on …`, the default is `on idle`: it loads by itself as soon as the browser has nothing to do.
