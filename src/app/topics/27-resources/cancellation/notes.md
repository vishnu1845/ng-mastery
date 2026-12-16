## Definition

When a [[resource|resource]] starts a new load (new params, `reload()`, `set()` or destroy), it **aborts the old one**: the loader's **`abortSignal`** fires. A loader that passes `abortSignal` on to `fetch()` or its own timers really stops the old work. Either way, the resource **throws away the old answer**, so a slow, stale response can never overwrite a newer one. [[rx-resource|`rxResource()`]] and [[http-resource|`httpResource()`]] unsubscribe instead, which cancels the HTTP request.

## Example

```ts
readonly person = resource({
  params: () => this.id(),
  // PASS IT ON: fetch() rejects with an AbortError when the signal fires
  loader: async ({ params, abortSignal }) => {
    const response = await fetch(`/api/people/${params}`, { signal: abortSignal });
    return (await response.json()) as Person;
  },
});
```

## Key points

- **Measured in the demo:** pick 1, 2, 3, 100 ms apart, each load takes 600 ms:

  | Loader                                | Started | Aborted / cancelled | Finished | Shown      |
  | ------------------------------------- | ------- | ------------------- | -------- | ---------- |
  | `resource()`, passes `abortSignal` on | 3       | **2**               | 1        | Mikasa (3) |
  | `resource()`, ignores `abortSignal`   | 3       | 0                   | **3**    | Mikasa (3) |
  | `httpResource()`                      | 3       | **2**               | 1        | Naruto (3) |

- **The screen was right in all three.** Ignoring `abortSignal` doesn't show stale data; it only wastes work: two loads ran to the end and their answers were dropped.
- **`httpResource()` and `rxResource()` cancel for you.** The demo counted requests in an [[interceptor|interceptor]]: 3 sent, 2 cancelled before an answer. On a real backend that means fewer responses downloaded and parsed.
- **Pass `abortSignal` on** whenever the loader uses `fetch()`, a timer, or another API that accepts one. Code that ignores it still works, just more slowly.
- **An aborted load is not an error.** The status never shows `error` for it; the resource has already moved on to the new load.

## Say it like this

**Q: How does a resource handle cancellation?**

"When a new load starts, the resource aborts the old one: the loader's abortSignal fires and the old answer is thrown away, so a slow response can never overwrite a newer one. httpResource really cancels the HTTP request. In my own loaders, I pass abortSignal on to fetch."
