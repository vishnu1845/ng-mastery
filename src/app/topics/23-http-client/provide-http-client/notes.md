## Definition

**`HttpClient`** is Angular's [[service|service]] for talking to a server over HTTP. Every method returns an [[observable|Observable]]. It is available in every app; **`provideHttpClient()`** in `app.config.ts` **configures** it, with **features** like `withInterceptors()` as arguments. It sends requests with the browser's **`fetch`** API by default.

## Example

```ts
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
};

// any service or component
export class UsersApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<User[]>('/api/users');
  }
}
```

## Key points

- **Measured in the demo**, the same GET through two setups, checked with the browser's Resource Timing API:

  | Setup                           | Sent by                                |
  | ------------------------------- | -------------------------------------- |
  | `provideHttpClient()`           | **fetch**                              |
  | `provideHttpClient(withXhr())`  | **XMLHttpRequest**                     |
  | no `provideHttpClient()` at all | **fetch**: it works, with the defaults |

- **The features**, all passed to `provideHttpClient(...)`:

  | Feature                        | What it does                                                                   |
  | ------------------------------ | ------------------------------------------------------------------------------ |
  | `withInterceptors([...])`      | Functional interceptors (topic 24)                                             |
  | `withXhr()`                    | Use `XMLHttpRequest` instead of fetch. Needed for **upload progress**          |
  | `withFetch()`                  | ⚠️ Deprecated: fetch is already the default                                    |
  | `withInterceptorsFromDi()`     | Old class interceptors registered with `HTTP_INTERCEPTORS`                     |
  | `withXsrfConfiguration({...})` | Change the XSRF cookie and header names. `withNoXsrfProtection()` turns it off |
  | `withRequestsMadeViaParent()`  | A lazy route's client sends requests through the parent's interceptors         |
  | `withJsonpSupport()`           | ⚠️ Deprecated in 22.1 (XSS risk)                                               |

- **The provider is optional since Angular 21.** `HttpClient` is `providedIn: 'root'`. In older versions, forgetting `provideHttpClient()` was the famous **NG0201** "No provider for `HttpClient`", and many tutorials still say so.
- **Fetch is the new default.** Before Angular 22, the default was `XMLHttpRequest`, and you added `withFetch()` to switch. Now it is the other way round. Fetch also works on the server for [[ssr|SSR]]; `withXhr()` on the server is deprecated and planned for removal in Angular 23.
- **`HttpClientModule` is deprecated.** Older apps import it in an [[ngmodule|NgModule]]; the replacement is `provideHttpClient(withInterceptorsFromDi())`. Note: importing it still sets up the **XHR** backend.
- **Per-request options passed straight to fetch:** `keepalive`, `priority`, `cache`, `mode`, `redirect`, `credentials`, `integrity`, `referrer` and `referrerPolicy`. `timeout` (in ms) works on both backends.
- Requests are **lazy**: nothing is sent until something subscribes (next lesson).

## Say it like this

**Q: How do you set up HttpClient in Angular?**

"Since version 21, HttpClient is available in every app, so I can just inject it. I add provideHttpClient in app.config when I want to configure it, for example with withInterceptors for auth tokens. Every method returns an Observable, so nothing is sent until I subscribe. It uses fetch by default."
