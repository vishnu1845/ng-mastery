## Definition

JavaScript in a page runs on one **[[main-thread|main thread]]**: the same thread that handles clicks, runs Angular and paints the screen. While a long calculation runs there, the page is frozen. A **[[web-worker|web worker]]** is a second thread with its own global scope and **no [[dom|DOM]]**. The page and the worker talk only with `postMessage()`, and each message is **copied** ([[structured-clone|structured clone]]). `ng generate web-worker` creates one, and the Angular build [[bundle|bundles]] it when you write `new Worker(new URL('./x.worker', import.meta.url))`.

## Example

```ts
// primes.worker.ts
addEventListener('message', ({ data }) => {
  postMessage(countPrimes(data.limit));
});

// a component: the worker counts, the page stays smooth
const worker = new Worker(new URL('./primes.worker', import.meta.url), { type: 'module' });
worker.onmessage = ({ data }) => this.count.set(data);
worker.postMessage({ limit: 2_000_000 });
```

## Key points

- **Measured in the demo** (counting the primes below 2,000,000, the slow way):

  | What                                                          | Result                                                        |
  | ------------------------------------------------------------- | ------------------------------------------------------------- |
  | On the main thread, with a 10 ms timer running                | 148933 primes · **timer ticks while working: 0 · frames: 0**  |
  | The same count in a web worker                                | 148933 primes · timer ticks > 5 · frames > 2                  |
  | Inside the worker: `typeof document`, `typeof window`, `self` | `undefined` · `undefined` · `DedicatedWorkerGlobalScope`      |
  | Send `{ id: 7, qty: 1 }`, the worker sets `qty = 99`          | the worker's copy: 99 · **the page's object: still 1**        |
  | `worker.postMessage({ onDone: () => 1 })`                     | throws **DataCloneError**: the function could not be cloned   |
  | `postMessage(buffer, [buffer])`, a 1 MB `ArrayBuffer`         | the worker got 1048576 bytes · **the page's buffer: 0 bytes** |

- **Use a worker for pure computation:** parsing a big file, filtering or sorting a huge array, image processing, encryption, diffing. Not for DOM work, and not for HTTP calls (they don't block anyway).
- **Messages are copies.** Big data costs time to copy, so **transfer** `ArrayBuffer`s instead (the second argument): they move in no time, and the sender can't use them anymore (measured: 0 bytes left).
- **Functions, DOM nodes and class methods can't be sent** (measured: DataCloneError). Send plain data.
- **The exact form matters:** the builder only bundles a worker written as `new Worker(new URL('./file', import.meta.url))`. `ng generate web-worker` also adds a `tsconfig.worker.json` for the worker's types.
- **Server rendering:** there is no `Worker` on the server. Create workers in the browser only (in an event handler, or with `afterNextRender()`).
- **`NgZone.runOutsideAngular()`** solves a different problem: in apps with [[zone-js|Zone.js]] it stops frequent events from starting [[change-detection|change detection]]. The work still runs on the main thread. A worker moves the work itself away.

## Say it like this

"The main thread runs my code, Angular and the painting, so a long calculation freezes the page. A web worker runs it on another thread with no DOM, and we talk with postMessage, where the data is copied. In my demo counting the primes below two million on the main thread painted zero frames, and in a worker the page kept painting. Changing an object in the worker didn't change the page's object, sending a function threw DataCloneError, and a transferred buffer left zero bytes behind."
