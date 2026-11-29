## Definition

**`switchMap`** **cancels the previous inner observable** when a new value arrives and switches to the new one. Best for **search/autocomplete** and **route params**, where only the latest result matters.

## Example

```ts
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

// THE SEARCH PATTERN
this.search.valueChanges.pipe(
  debounceTime(300), // wait for a pause (topic 19)
  distinctUntilChanged(), // skip the same term twice
  switchMap((term) => this.api.search(term)), // cancel the old request
);

// ROUTE PARAMS: going from /users/1 to /users/2 cancels user 1's request
this.route.paramMap.pipe(switchMap((params) => this.api.getUser(params.get('id')!)));
```

## Key points

- **Measured in the demo**, clicks at 0, 300, 600 and 1600 ms, every request takes 500 ms:

  | Request | What happened                                |
  | ------- | -------------------------------------------- |
  | 1       | ✗ **cancelled** at 300 ms, when click 2 came |
  | 2       | ✗ **cancelled** at 600 ms, when click 3 came |
  | 3       | ✓ finished at 1100 ms                        |
  | 4       | ✓ finished at 2100 ms                        |

  Output: **r3 r4**. Started 4, finished 2, cancelled 2.

- **The search box, measured** (typing "angular", 60 ms between keys, each request 600 ms):

  | Pipeline                                                     | Requests started | Cancelled |
  | ------------------------------------------------------------ | ---------------- | --------- |
  | `switchMap` only                                             | **7**            | 6         |
  | `debounceTime(300)` + `distinctUntilChanged()` + `switchMap` | **1**            | 0         |

  `switchMap` alone keeps the screen right, but still **sends** every request. Debouncing stops them from being sent at all. Use both.

- **"Cancelled" is real:** with `HttpClient`, unsubscribing aborts the request (`AbortController` in the fetch backend, topic 17). The browser's network tab shows it as cancelled.
- ⚠️ **Don't use it for writes.** A second "Save" or "Delete" click would cancel the first request; the server may have done the work, but you lose the response. Use `concatMap` or `exhaustMap`.
- **The default choice for reads** where only the latest answer matters: search, filters, route params, "load details of the selected item".

## Say it like this

"switchMap cancels the previous inner observable when a new value arrives and switches to the new one. So only the latest request's result reaches the screen, and the older requests are actually aborted. In my demo, three quick clicks gave only the third result, and the first two requests were cancelled. It's the standard choice for search and route params, usually after debounceTime and distinctUntilChanged: in my search box, switchMap alone sent seven requests for 'angular' and cancelled six, and with debounce in front it sent just one. I avoid it for writes like save or delete, because a second click would cancel the first request."
