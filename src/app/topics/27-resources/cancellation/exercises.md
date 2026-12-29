# Predict: Click, click, click

You click "Next" three times, very fast. The server needs 400 ms. What does the console show?

## Code

```ts
import { Component, resource, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `<button (click)="id.set(id() + 1)">Next</button>`,
})
export class App {
  id = signal(1);

  hero = resource({
    params: () => this.id(),
    loader: async ({ params, abortSignal }) => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      console.log(params, abortSignal.aborted ? 'too late' : 'shown');
      return params;
    },
  });
}
```

## Answers

- [ ] 4 shown
- [x] The old ones run to the end, but come too late; only the last one is shown
- [ ] 1 shown, 2 shown, 3 shown, 4 shown

## Checks

- click "Next" 3 times | wait 1200 | log has "4 shown" | log has "1 too late"

## Why

A new request aborts the one before it, and an old answer can never replace a newer one. But the browser stops real work only when you pass the signal on: `fetch(url, { signal: abortSignal })`. `httpResource` does that for you.
