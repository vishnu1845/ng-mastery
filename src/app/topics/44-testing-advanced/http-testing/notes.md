## Definition

**`provideHttpClientTesting()`** replaces the real HTTP backend in a test: requests go to an **HttpTestingController** instead of the network. The test finds a request with **`expectOne()`**, checks its method, URL, params and body, then answers it with **`flush(body)`**, or with an error status. At the end, **`verify()`** fails if any request was left unanswered.

## Example

```ts
beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  http = TestBed.inject(HttpTestingController);
});

afterEach(() => http.verify());

it('loads a page of the menu', async () => {
  const menu = firstValueFrom(TestBed.inject(MenuApi).menu(2));

  const request = http.expectOne((req) => req.url === '/api/menu');
  expect(request.request.params.get('page')).toBe('2');
  request.flush([{ name: 'Ramen', price: 980 }]);

  expect(await menu).toEqual([{ name: 'Ramen', price: 980 }]);
});
```

## Key points

- **Measured in the demo:**

  | Measured                                                 | Result                                                                                          |
  | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
  | `menu(2)`, `expectOne(…)`, `flush([Ramen])`              | request `GET /api/menu?page=2`, response `[{"name":"Ramen","price":980}]`                       |
  | `menu()` never subscribed, then `expectOne('/api/menu')` | `Expected one matching request for criteria "Match URL: /api/menu", found none.`                |
  | A request left open, then `verify()`                     | `Expected no open requests, found 1: GET /api/menu?page=1`                                      |
  | `flush('Kitchen on fire', { status: 500, … })`           | `HttpErrorResponse`, status 500, `Http failure response for /api/menu?page=1: 500 Server Error` |
  | `expectOne({ method: 'POST', url: '/api/menu' })`        | found; body sent `{"name":"Mochi","price":300}`                                                 |

- **Order matters:** `provideHttpClient()` first, then `provideHttpClientTesting()`.
- **[[http-client|HttpClient]] observables are cold:** no `subscribe` (or `firstValueFrom`), no request. The "found none" error often means that.
- `expectOne('/api/menu')` matches the URL **without** the query string; to check params use a function or read `request.request.params`.
- Call `verify()` in `afterEach`: it catches requests your code sent but the test forgot about (duplicates, retries).
- Test errors with `flush(body, { status, statusText })` or `request.error(new ProgressEvent('error'))` for a network failure.
- [[http-resource|`httpResource()`]] uses the same backend, so the same controller answers it; await `fixture.whenStable()` or `TestBed.tick()` so the request is sent first.

## Say it like this

"In HTTP tests I add provideHttpClient and then provideHttpClientTesting, so requests go to HttpTestingController instead of the network. I find a request with expectOne, check its method, params and body, answer it with flush, and call verify after each test. In the demo, flush answered GET /api/menu with page 2, a 500 flush became an HttpErrorResponse, and verify failed with found 1 open request. An observable that nobody subscribed to never sent a request, so expectOne said it found none."
