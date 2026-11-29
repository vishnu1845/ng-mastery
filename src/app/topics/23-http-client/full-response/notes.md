## Definition

By default [[http-client|`HttpClient`]] gives you only the **body**, parsed as JSON. The **`observe`** option asks for more: **`'response'`** gives the whole `HttpResponse` (status, headers and body), and **`'events'`** gives every step of the request. The **`responseType`** option reads the body as `'text'`, `'blob'` or `'arraybuffer'` instead of JSON.

## Example

```ts
// THE HEADERS: pagination total in X-Total-Count
this.http
  .get<User[]>('api/users', { params: { page, limit: 3 }, observe: 'response' })
  .subscribe((response) => {
    this.users.set(response.body ?? []);
    this.total.set(Number(response.headers.get('X-Total-Count')));
  });

// NOT JSON
this.http.get('notes.txt', { responseType: 'text' }); // Observable<string>
this.http.get('report.pdf', { responseType: 'blob' }); // Observable<Blob>, for downloads
```

## Key points

- **Measured in the demo**, the same kind of request with different options:

  | Option                   | What came back                                                  |
  | ------------------------ | --------------------------------------------------------------- |
  | none (`observe: 'body'`) | an array of 3 users. Status and headers are **gone**            |
  | `observe: 'response'`    | `HttpResponse`: status 200, `X-Total-Count` **8**, body 3 users |
  | `observe: 'events'`      | events **Sent, Response**                                       |
  | `responseType: 'text'`   | a string                                                        |
  | `responseType: 'blob'`   | a `Blob`: 221 bytes, `application/json`                         |

- **Pagination, measured:** with `limit: 3`, the total from the header gave "1–3 of 8", then "4–6 of 8", then "7–8 of 8".
- **`observe: 'events'`** is mostly for progress (next lessons). With the fetch backend, a plain GET gave only `Sent` and `Response`; asking for progress adds `ResponseHeader` and `DownloadProgress` events.
- **The types follow the options:** `observe: 'response'` returns `Observable<HttpResponse<User[]>>`, and `responseType: 'text'` returns `Observable<string>`, so a generic like `get<User[]>` is not allowed with it.
- ⚠️ **Cross-origin headers:** the browser only lets your code read a few standard response headers from another origin. The server must list the rest in `Access-Control-Expose-Headers` (lesson "CORS & the dev proxy"), or `headers.get('X-Total-Count')` returns `null`.
- `response.ok` is `true` for 2xx. An error status never reaches `next`: it goes to `error` (lesson "HTTP errors").

## Say it like this

"By default HttpClient gives me just the body, parsed as JSON. With observe 'response' I get the full HttpResponse with status and headers, which I use for pagination totals; in my demo the X-Total-Count header said 8, so the pager showed 1 to 3 of 8. observe 'events' gives every step, mainly for progress. And responseType text or blob reads non-JSON, like files. From another origin, the server must expose custom headers through CORS, or I get null."
