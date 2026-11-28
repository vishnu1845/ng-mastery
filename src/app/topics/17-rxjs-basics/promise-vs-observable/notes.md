## Definition

A **[[promise|Promise]]** resolves once with a single value and can't be cancelled. An **[[observable|Observable]]** is a stream: it can emit multiple values over time, is lazy until subscribed, can be cancelled with `unsubscribe()`, and gives us [[operator|operators]] like `map` and `switchMap`.

## Example

```ts
// PROMISE: starts now, one value, can't be stopped
const user = new Promise<User>((resolve) => {
  // runs immediately, even if nobody calls .then()
  setTimeout(() => resolve(loadUser()), 1000);
});
user.then((value) => console.log(value));

// OBSERVABLE: starts on subscribe, many values, can be stopped
const user$ = new Observable<User>((subscriber) => {
  const id = setTimeout(() => subscriber.next(loadUser()), 1000);
  return () => clearTimeout(id); // runs on unsubscribe()
});
const subscription = user$.subscribe((value) => console.log(value));
subscription.unsubscribe(); // the request is cancelled
```

## Key points

- **Measured in the demo**, the same five experiments:

  | Experiment                         | Promise                                  | Observable                                 |
  | ---------------------------------- | ---------------------------------------- | ------------------------------------------ |
  | Create it, never use it            | executor ran **1** time                  | producer ran **0** times                   |
  | Send three values                  | got **a** (the other two ignored)        | got **a, b, c**                            |
  | Two consumers                      | executor ran 1 time, **same** value      | producer ran **2** times, different values |
  | Cancel a 1000 ms request at 300 ms | still finished at 1000 ms                | teardown at 300 ms: **cancelled**          |
  | Sync or async?                     | before → after → then (**always async**) | before → next → after (**can be sync**)    |

- **The usual table:**

  | Feature     | Promise                  | Observable                       |
  | ----------- | ------------------------ | -------------------------------- |
  | Values      | Single value             | Multiple values over time        |
  | Execution   | Eager (runs immediately) | Lazy (runs only on subscribe)    |
  | Cancellable | ❌ No                    | ✅ Yes (`unsubscribe()`)         |
  | Sync/Async  | Always async             | Can be sync or async             |
  | Operators   | ❌ None                  | ✅ `map`, `filter`, `switchMap`… |
  | Retry       | Manual, awkward          | Built in: `retry()`              |
  | Consumers   | Share one result         | Each subscriber runs it again    |

- **Why Angular uses Observables:** HTTP requests can be cancelled (`switchMap` cancels the old search request when the user types again), values like route params and form changes keep coming, and operators handle debounce, retry and combining.
- **When a Promise fits better:** a one-off value in `async` code, like an app initializer or a test. `firstValueFrom()` converts (next lessons).
- ⚠️ **"Each subscriber runs it again"** cuts both ways: two subscribers to `http.get()` send two requests (lesson [[cold-observable|cold vs hot]]).

## Say it like this

"A Promise resolves once with a single value and can't be cancelled. An Observable is a stream: it can emit multiple values over time, is lazy until subscribed, and gives us operators like map and switchMap to transform that stream. I measured it: a Promise's executor ran as soon as I created it, an Observable's producer didn't run at all until I subscribed. When I cancelled a request after 300 milliseconds, the Promise still finished at one second, but unsubscribing from the Observable ran its teardown and cancelled it. And a Promise is always async, while of(1) delivered its value during subscribe. That's why Angular uses Observables for HTTP, routing and forms."
