## Definition

**Cross-site request forgery (CSRF or XSRF)** is when another website makes the user's browser send a request to your server. The browser adds your cookies, so the request looks logged in. The common defense is a **double-submit token**: your server sets a readable cookie (`XSRF-TOKEN`), your app copies it into a header (`X-XSRF-TOKEN`), and the server accepts the request only if they match. Another site can make the browser send the cookie, but it cannot read it to set the header. Angular's **[[http-client|HttpClient]] does the copying for you** on every same-site request that is not `GET` or `HEAD`; the server must do the check.

## Example

```ts
// app.config.ts: on by default, these are the default names
provideHttpClient(withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }));

// any service: nothing to do, the header is added for you
transfer() {
  return this.http.post('/demo-session/transfer', { to: 'Zoro', coins: 500 });
}
```

## Key points

- **Measured in the demo** (cookie `XSRF-TOKEN=naruto-123` unless the row says otherwise):

  | Measured                                                              | Result                                                  |
  | --------------------------------------------------------------------- | ------------------------------------------------------- |
  | `http.get('/api/orders')`                                             | no header: reads are not protected                      |
  | `http.post('/api/orders', order)`                                     | `X-XSRF-TOKEN: naruto-123`                              |
  | `http.post('https://api.other.test/orders', …)`                       | no header: never sent to another origin                 |
  | `withXsrfConfiguration({ cookieName: 'CSRF', headerName: 'X-CSRF' })` | `X-CSRF: goku-9`                                        |
  | `withNoXsrfProtection()`                                              | no header                                               |
  | No cookie at all                                                      | no header                                               |
  | The real server: POST, then get the cookie, then POST again           | `403 XSRF token missing` · `200 Sent 500 coins to Zoro` |
  | A forged POST (the cookie goes along, no header)                      | `403 XSRF token missing`                                |

- **Angular only does the client half.** The server must set the cookie (readable, not httpOnly) and reject requests whose header does not match. Without the server check, the header means nothing.
- **Only same-origin, state-changing requests** get the header, so the token never leaks to other sites. A separate API domain needs its own setup (and [[cors|CORS]] with credentials).
- Keep `GET` requests free of side effects: they are never protected.
- `SameSite=Lax` or `Strict` cookies block most cross-site requests too; use both layers.
- `HttpClientXsrfModule` is deprecated: use `withXsrfConfiguration()` and `withNoXsrfProtection()`.

## Say it like this

"XSRF is when another site makes the user's browser call my server, and the browser adds my cookies. The defense is a double-submit token: the server sets a readable XSRF-TOKEN cookie, HttpClient copies it into the X-XSRF-TOKEN header on same-origin POST, PUT and DELETE requests, and the server compares them. In the demo, GET requests and requests to another origin got no header. This site's server refused a transfer with 403 until the cookie existed, then accepted it, and a forged request without the header got 403."
