# Write: Try again, twice

The server fails two times and works the third time. Try up to **2** more times before giving up.

## Code

```ts
import { defer, of, retry, throwError } from 'rxjs';

let calls = 0;
const flaky$ = defer(() => {
  calls++;
  console.log('call', calls);
  return calls < 3 ? throwError(() => new Error('503')) : of('hello');
});

flaky$.subscribe({
  next: (text) => console.log(text),
  error: () => console.log('gave up'),
});
```

## Solution

```ts
import { defer, of, retry, throwError } from 'rxjs';

let calls = 0;
const flaky$ = defer(() => {
  calls++;
  console.log('call', calls);
  return calls < 3 ? throwError(() => new Error('503')) : of('hello');
});

flaky$.pipe(retry(2)).subscribe({
  next: (text) => console.log(text),
  error: () => console.log('gave up'),
});
```

## Checks

- The third call works | log "call 1, call 2, call 3, hello"

## Hint

`retry(2)` means two **more** tries after the first one.

## Why

`retry` subscribes to the source again when it fails, which sends the request again. Only do that for reading: a repeated "Pay" pays twice. In real apps add a pause: `retry({ count: 2, delay: 1000 })`.
