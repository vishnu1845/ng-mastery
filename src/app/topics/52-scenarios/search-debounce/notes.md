## Definition

**Search as you type** is the classic RxJS machine test. Push every keystroke into a [[subject]], then build a [[pipe|pipe]]: **[[debouncing|`debounceTime`]]** waits until typing pauses, **`distinctUntilChanged`** skips a search that is the same as the last one, a minimum length skips one-letter searches, and **[[switch-map|`switchMap`]]** sends the request and **cancels** the one before it, so an old, slow answer can never overwrite a newer one. Put **[[catch-error|`catchError`]] inside** `switchMap`, so one failed search doesn't kill the search box.

## Example

```ts
private readonly terms = new Subject<string>();

readonly state = toSignal(
  this.terms.pipe(
    debounceTime(300), // wait until typing pauses for 300 ms
    map((term) => term.trim()),
    distinctUntilChanged(), // "nar" then "nar " is one search
    switchMap((query) =>
      query.length < 2
        ? of({ ...IDLE, query })
        : this.http.get<User[]>('api/users', { params: { q: query } }).pipe(
            map((users) => ({ query, users, loading: false, error: '' })),
            // INSIDE switchMap: one failed search shows an error, the next one still runs
            catchError((error) => of({ ...IDLE, query, error: errorText(error) })),
            startWith({ ...IDLE, query, loading: true }),
          ),
    ),
  ),
  { initialValue: IDLE },
);

search(term: string) {
  this.terms.next(term); // (input)="search($event.target.value)"
}
```

## Key points

- **Measured in the demo** (each case on a fresh mock server):

  | Measured                                                 | Result                                                           |
  | -------------------------------------------------------- | ---------------------------------------------------------------- |
  | Typing "naruto" one letter every 50 ms                   | 1 request: `GET api/users?q=naruto` · results: Naruto            |
  | "na", a 450 ms pause, then "nar"                         | 2 requests (`q=na`, `q=nar`) · results: Naruto                   |
  | "nar", a pause, then "nar " (a trailing space)           | 1 request: trim + `distinctUntilChanged` skipped the second      |
  | One letter: "n"                                          | no requests                                                      |
  | A 500 ms server: "nar" typed while "na" is still loading | 2 requests · 1 cancelled · results for "nar"                     |
  | "na" answers after "nar" (600 ms vs 30 ms), `mergeMap`   | answers shown: nar, then na · **the screen ends on "na"**        |
  | The same race, `switchMap`                               | answers shown: nar · the screen ends on "nar"                    |
  | A search fails (500), then the user types "itachi"       | the error shows, then `GET api/users?q=itachi` · results: Itachi |
  | The same with `catchError` **outside** `switchMap`       | "error shown", then **complete**: the search box is dead         |

- **Why each [[operator|operator]]:** `debounceTime` saves requests while typing, `distinctUntilChanged` saves repeats, the length check saves useless searches, `switchMap` fixes the **out-of-order answers** bug. Say all four in an interview.
- **`mergeMap` is the bug to name:** it keeps every request, so a slow old answer can land last and show results for the wrong text. `switchMap` unsubscribes from the old request, and [[http-client|`HttpClient`]] aborts it.
- **Where `catchError` goes matters.** Outside `switchMap`, the error ends the whole stream: the [[observable]] completes and later typing does nothing. Inside, only that one request is replaced with an error state.
- **Debounce vs [[throttling|throttle]]:** debounce waits for a pause (search boxes); throttle lets one through per time window (scroll, resize).
- **One state object** (`query`, `users`, `loading`, `error`) turned into a [[signal|signal]] with [[to-signal|`toSignal()`]] keeps the [[template|template]] simple and the states consistent.
- **Signals-only version:** a `query` signal with a [[resource]] or [[http-resource|`httpResource`]] also cancels old requests, but it has no built-in debounce. You still need a debounced signal or an RxJS step for the waiting.

## Say it like this

"I push each keystroke into a Subject, then debounceTime of 300 milliseconds waits for a pause, trim and distinctUntilChanged skip repeats, and a length check skips one-letter searches. switchMap sends the request and cancels the previous one, so a slow old answer can't overwrite the new results. catchError goes inside switchMap so one failure doesn't kill the box. In the demo, typing naruto sent one request, and with mergeMap the slow 'na' answer landed last and showed the wrong results, which switchMap prevented."
