# Predict: Who turns red?

The styles of `App` say that every `p` is red. Which text is red on the page?

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-child',
  template: `<p>Child</p>`,
})
export class Child {}

@Component({
  selector: 'app-root',
  imports: [Child],
  template: `
    <p>Parent</p>
    <app-child />
  `,
  styles: `
    p {
      color: red;
    }
  `,
})
export class App {}
```

## Answers

- [ ] Both: a `p` is a `p`
- [x] Only "Parent"
- [ ] Only "Child"
- [ ] None: styles need a class

## Checks

- style color of "app-root > p" is "rgb(255, 0, 0)" | style color of "app-child p" is not "rgb(255, 0, 0)"

## Why

Angular adds a hidden attribute to the elements of `App` and to its styles, so `p` really means "a `p` from the template of `App`". The `p` inside the child belongs to another template, and stays as it was.
