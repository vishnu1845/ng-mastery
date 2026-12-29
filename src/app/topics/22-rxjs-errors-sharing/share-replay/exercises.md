# Fix: One config, two requests

Header and footer both read the config, and the server gets two requests. Send **one**, and give the late reader the same answer.

## Code

```ts
import { defer, delay, of, shareReplay } from 'rxjs';

const config$ = defer(() => {
  console.log('request');
  return of('dark').pipe(delay(30));
});

config$.subscribe((theme) => console.log('header', theme));
setTimeout(() => {
  config$.subscribe((theme) => console.log('footer', theme));
}, 100);
```

## Solution

```ts
import { defer, delay, of, shareReplay } from 'rxjs';

const config$ = defer(() => {
  console.log('request');
  return of('dark').pipe(delay(30));
}).pipe(shareReplay(1));

config$.subscribe((theme) => console.log('header', theme));
setTimeout(() => {
  config$.subscribe((theme) => console.log('footer', theme));
}, 100);
```

## Checks

- One request, two readers | wait 300 | log "request, header dark, footer dark"

## Hint

The number is how many values a late reader gets: `shareReplay(1)`.

## Why

`shareReplay(1)` subscribes to the source once and remembers its last value for everybody who comes later. `share()` shares too, but remembers nothing: the footer would start a second request.
