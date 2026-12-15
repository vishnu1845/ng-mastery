## Definition

After login, the app needs to prove who the user is on every request. Two common ways: keep a **[[jwt|JWT]]** (JSON Web Token) in **`localStorage`** and add it to an `Authorization` header with an [[interceptor|interceptor]], or let the server set an **httpOnly cookie** that the browser sends by itself. Any script running in the page can read `localStorage`, so one [[xss|XSS]] bug leaks the token. An httpOnly cookie is invisible to scripts. A JWT is **signed, not encrypted**: anyone holding it can read its payload, and only the server can check the signature.

## Example

```ts
// src/server.ts: the server sets the session; scripts in the page can never read it
app.get('/demo-session/login', (req, res) => {
  res.setHeader('Set-Cookie', 'demo_session=…; HttpOnly; Secure; SameSite=Strict; Path=/');
  res.json({ user: 'Sasuke' });
});

// the Angular side: nothing to store, the browser sends the cookie with each same-site request
login() {
  return this.http.get<{ user: string }>('/demo-session/login');
}
```

## Key points

- **Measured in the demo** (the cookies are set by this site's own server):

  | Measured                                                              | Result                                                               |
  | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
  | `localStorage.setItem('access_token', jwt)`, then any script reads it | read: true, 3 parts, 128 characters                                  |
  | `atob()` on the middle part                                           | `{"sub":"sasuke","name":"Sasuke","role":"genin"}`: no key needed     |
  | Change `role` to `kage`, keep the signature                           | decodes as `kage`; only a server that checks the signature notices   |
  | `document.cookie = 'demo_session=forged; HttpOnly; Path=/'`           | the cookie is not created: scripts cannot set httpOnly cookies       |
  | Log in: the server sets `demo_session` (HttpOnly) and `demo_theme`    | `document.cookie` shows `demo_theme=dark` only · the server got both |
  | An injected script after login                                        | can read the session: false · can use it while on the page: true     |
  | Log out: the server expires the cookies                               | the server got nothing                                               |

- **httpOnly cookies stop token theft, not XSS.** The injected script could still send requests as the user while the page is open. Fix XSS first; httpOnly limits the damage.
- **Cookies need [[xsrf|XSRF]] protection** (the server checks a token, see the XSRF lesson) and `SameSite`. Tokens in headers do not, because other sites cannot set your headers.
- **Never put secrets in a JWT payload**: it is readable by anyone. Never trust a role decoded in the browser; the server decides.
- A common middle ground: a short-lived access token in memory (a [[signal]] in a [[service|service]], gone on reload) plus a [[refresh-token|refresh token]] in an httpOnly cookie.
- `sessionStorage` has the same problem as `localStorage`: any script can read it.

## Say it like this

"localStorage is easy for a login token, but any script in the page can read it, so one XSS bug leaks it. An httpOnly cookie set by the server is invisible to scripts and sent by the browser itself, but then I need XSRF protection. In the demo, a script could not create an httpOnly cookie, and after login document.cookie showed only the theme while the server got the session. An injected script still used the session through fetch, so httpOnly limits damage, it does not fix XSS."
