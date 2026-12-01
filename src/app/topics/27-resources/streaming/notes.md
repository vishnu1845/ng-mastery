## Definition

A **streaming [[resource|resource]]** gets many values from one load. Instead of `loader`, you pass **`stream`**: an async function that returns a **[[signal|signal]] of `{ value }` or `{ error }`** (`ResourceStreamItem<T>`). The resource shows whatever that signal holds, so every time you set it, `value()` updates. It suits answers that arrive in pieces: an AI chat reply, a progress feed, a WebSocket.

## Example

```ts
import { resource, ResourceStreamItem, signal } from '@angular/core';

readonly answer = resource({
  params: () => this.question(),
  stream: async ({ params, abortSignal }) => {
    const out = signal<ResourceStreamItem<string>>({ value: '' });

    // keep writing into the signal after returning it
    readChunks(params, abortSignal, {
      chunk: (text) => out.update((item) => ({ value: ('value' in item ? item.value : '') + text })),
      fail: (error) => out.set({ error }),
    });

    return out;
  },
});
```

## Key points

- **Measured in the demo** (one word every 150 ms):

  | Moment               | `status()` | `value()` / `error()`     | Chunks |
  | -------------------- | ---------- | ------------------------- | ------ |
  | after 400 ms         | `resolved` | "Signals hold"            | 2      |
  | the end              | `resolved` | the full 12-word sentence | 12     |
  | the connection drops | `error`    | "The connection dropped"  | 4      |

- **It is `resolved` from the first chunk**, not when the stream ends. Status history for the drop: `loading → resolved → error`. There is no "done" status; add your own signal if the UI needs one.
- **`{ error }` moves it to the error state.** Like any error state, `value()` now throws, so the words that already arrived are gone unless you keep them yourself.
- **A new question aborts the old stream:** stop writing when [[abort-signal|`abortSignal`]] fires.
- **[[rx-resource|`rxResource()`]] is built on this:** each [[observable|Observable]] emission is written into such a signal for you. If your source is already an Observable (a WebSocket from RxJS), use `rxResource()` and skip the hand-written signal.

## Say it like this

"A streaming resource gets many values from one load. Instead of loader I pass stream, which returns a signal of value or error, and I keep setting it as data arrives, like an AI reply word by word. In my demo the status was resolved after the first chunk, not at the end, and setting an error after four chunks moved it to error with 'The connection dropped'. A new question aborts the old stream. rxResource does the same for Observables."
