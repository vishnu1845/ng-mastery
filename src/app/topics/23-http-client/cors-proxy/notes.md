## Definition

**[[cors|CORS]]** (Cross-Origin Resource Sharing) is a browser rule: a page may read a response from **another origin** (a different protocol, host or port) only if that server allows it with an **`Access-Control-Allow-Origin`** header. Otherwise the browser blocks the response, and your code gets **status 0**. In development, the usual fix is a **proxy** in the Angular dev server, so the app calls its own origin.

## Example

```json
// proxy.conf.json
{
  "/api": {
    "target": "http://localhost:3000",
    "secure": false
  }
}
```

```json
// angular.json → projects → app → architect → serve → options
"proxyConfig": "proxy.conf.json"
```

```ts
// the app calls a relative URL: browser → localhost:4200/api → (proxy) → localhost:3000/api
this.http.get<User[]>('/api/users');
```

## Key points

- **Measured in the demo**, on the production server at `http://localhost:4000`:

  | Request                                      | Result                                                                                                   |
  | -------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
  | `http://localhost:4000/demo-data/users.json` | ✓ 200, 3 users (same origin)                                                                             |
  | `http://127.0.0.1:4000/demo-data/users.json` | ❌ **status 0**. Console: "has been **blocked by CORS policy**: No 'Access-Control-Allow-Origin' header" |
  | `http://localhost:59321/users` (no server)   | ❌ **status 0**. Console: `ERR_CONNECTION_REFUSED`                                                       |

  Same server, same file: `localhost` and `127.0.0.1` are **different origins**. And in code, a CORS block and a dead server look the same, status 0.

- **The browser enforces CORS, not the server.** The request may reach the server; the browser just hides the response. That's why Postman and curl "work" when the app doesn't.
- **The real fix is on the server:** it sends `Access-Control-Allow-Origin` with your site's origin. Custom headers like `Authorization`, and methods like `PUT` or `DELETE`, first trigger a **preflight** `OPTIONS` request, which the server must answer too.
- **The proxy is for `ng serve` only.** It does not exist in the production build. In production, serve the app and the API from the same domain (a reverse proxy like nginx), or configure CORS on the API.
- ⚠️ **Don't fight CORS from Angular.** Adding an `Access-Control-Allow-Origin` header to the request does nothing: it is a response header.
- Measured on `ng serve`: the dev server answered the `127.0.0.1` request with 200, because it allows cross-origin requests. So a CORS bug can hide in development and appear only in production.

## Say it like this

"CORS is a browser rule: a page can read a response from another origin only if that server allows it with Access-Control-Allow-Origin. Otherwise the browser blocks it and my code sees status 0. In my demo, localhost and 127.0.0.1 on the same port counted as different origins, and the request was blocked. It's enforced by the browser, which is why Postman works. In development I use a proxy.conf.json in the dev server; in production the API must send the CORS header, or sit on the same domain."
