## Definition

Interceptors form a **chain**. A request passes through them **in the order they are registered**, reaches the server, and the response comes back through them **in reverse order**. Any [[interceptor|interceptor]] can **short-circuit** the chain by returning a response itself instead of calling `next(req)`.

## Example

```ts
provideHttpClient(withInterceptors([a, b, c]));

// request:   a → b → c → server
// response:  server → c → b → a
```

## Key points

- **Measured in the demo**, one GET traced through every interceptor:

  | Setup                                                                              | Trace                                                      |
  | ---------------------------------------------------------------------------------- | ---------------------------------------------------------- |
  | `withInterceptors([A, B, C])`                                                      | A → B → C → server → C ← B ← A                             |
  | B returns `of(response)`                                                           | A → B answers itself → A ←. **C and the server never ran** |
  | `withInterceptors([A]), withInterceptorsFromDi(), withInterceptors([C])` + class B | A → B (class) → C → server → C ← B ← A                     |
  | `withInterceptors([A, C]), withInterceptorsFromDi()` + class B                     | A → C → B (class) → server → B ← C ← A                     |
  | `withInterceptors([retryTwice, B])`, the server fails twice                        | B's code ran **1** time, the server was called **3** times |

- **Mixing functional and class interceptors:** they run in the order their **features** are listed in `provideHttpClient(...)`. Measured: moving `withInterceptorsFromDi()` moved the class interceptor.
- **Why order matters:**
  - **A retry does not run the later interceptors again.** Angular calls each interceptor function once per request; `retry` only re-subscribes to what `next(req)` returned. Measured: with `[retryTwice, B]` and a server that failed twice, B's code ran **1** time and the server was called **3** times. So a token added after the retry is the same on every try, and [[operator|operators]] like `finalize` in later interceptors run once **per try**.
  - **Cache early:** a cache hit then skips everything after it.
  - **Logging, loader and errors on the outside**, so one user action is one log line, one spinner and one toast, not one per try.
- **A practical order:** `withInterceptors([loggingInterceptor, loaderInterceptor, cacheInterceptor, errorInterceptor, retryInterceptor, authInterceptor])`.
- Angular adds its own XSRF interceptor **first**, before yours.

## Say it like this

"Interceptors form a chain. The request goes through them in the order I register them, and the response comes back in reverse order. In my demo with A, B and C, the trace was A, B, C, server, then C, B, A. If one interceptor returns a response itself instead of calling next, everything after it is skipped; that's how a cache works. Class interceptors from withInterceptorsFromDi run wherever that feature sits in the provideHttpClient list."
