## Definition

A **[[promise|Promise]]** is an object for a **value that arrives later**, or an error. It starts **pending**, then settles once: **fulfilled** with a value or **rejected** with an error.

**`async`/`await`** is syntax on top of Promises. An `async` function always returns a Promise, and `await` **pauses that function** until a Promise settles, **without blocking the page**. The code reads top to bottom, like normal code.

## Example

```ts
// ONE BY ONE: each await waits for the previous call
async loadOneByOne(): Promise<void> {
  const profile = await api.profile(); // 300 ms
  const orders = await api.orders(); // then 500 ms
  const wishlist = await api.wishlist(); // then 400 ms → about 1200 ms in total
}

// IN PARALLEL: start all three, then wait for all of them
async loadInParallel(): Promise<void> {
  try {
    const [profile, orders, wishlist] = await Promise.all([
      api.profile(),
      api.orders(),
      api.wishlist(),
    ]); // about 500 ms: as long as the slowest call
  } catch (error) {
    // the first call that fails lands here
  }
}
```

## Key points

- **Measured in the demo:**

  |                      | Total time  | When orders fails                                            |
  | -------------------- | ----------- | ------------------------------------------------------------ |
  | `await` one by one   | **1201 ms** | Caught at 801 ms, and wishlist **never starts**              |
  | `Promise.all`        | **500 ms**  | **Rejects at 500 ms**; the two results that arrived are lost |
  | `Promise.allSettled` | **500 ms**  | Never rejects: "2 fulfilled, 1 rejected"                     |

- **Independent calls belong in `Promise.all`.** `await` inside a loop or line after line makes them wait for each other. Use one by one only when a call needs the previous result.
- **`all` vs `allSettled`:** `Promise.all` fails as soon as one call fails. `Promise.allSettled` waits for every call and reports `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }` for each, so a dashboard can still show the parts that loaded. (Also: `Promise.race` gives the first to settle, `Promise.any` the first to succeed.)
- **Errors:** a rejected Promise makes `await` throw, so `try`/`catch` works like it does for normal code. A rejection nobody catches shows up as "Uncaught (in promise)" in the console.
- **What runs first (measured):** sync code, then microtasks (`.then` callbacks and the code after `await`, in the order they were queued), then `setTimeout`. An `async` function runs **synchronously until its first `await`**, which is why "before await" printed before "sync end".

  | Order | Line                         | Why                                    |
  | ----- | ---------------------------- | -------------------------------------- |
  | 1     | sync start                   | Normal code                            |
  | 2     | async function, before await | An async function starts synchronously |
  | 3     | sync end                     | Normal code                            |
  | 4     | then callback                | Microtask, queued first                |
  | 5     | async function, after await  | Microtask, queued second               |
  | 6     | setTimeout callback          | Macrotask: after all microtasks        |

- **Where Angular uses them:** a `resource()` loader is an `async` function, `provideAppInitializer()` waits for a returned Promise, and tests use `await fixture.whenStable()`. `HttpClient` returns Observables, not Promises: `firstValueFrom()` turns one into a Promise (topic 17).
- **Promise vs [[observable|Observable]]:** a Promise is one value, starts right away, and can't be cancelled. An Observable can emit many values, starts only when subscribed, and can be cancelled by unsubscribing.

## Say it like this

**Q: What is the difference between Promises and async/await?**

"A Promise is a value that arrives later, or an error. async/await is cleaner syntax on top of Promises: the code reads top to bottom and errors use normal try/catch. The common mistake is awaiting independent calls one by one. I run them together with Promise.all, or Promise.allSettled when some may fail."
