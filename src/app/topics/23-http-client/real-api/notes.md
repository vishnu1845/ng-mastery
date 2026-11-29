## Definition

A **real public API** is called exactly like your own: [[http-client|`HttpClient`]] with the full URL. Three things change: the API's **response shape** is not yours, so type only the fields you use and **map them** to your own model; the server must **allow [[cors|CORS]]** for your site; and public APIs have **rate limits**, so handle 403/429 and status 0.

## Example

```ts
// WHAT GITHUB SENDS: only the fields we use, in its names
interface GithubUser {
  login: string;
  name: string | null;
  public_repos: number;
  created_at: string;
}

// WHAT THE APP USES
export interface Profile {
  login: string;
  name: string;
  repos: number;
  joined: number;
}

@Injectable({ providedIn: 'root' })
export class GithubApi {
  private readonly http = inject(HttpClient);

  user(login: string): Observable<Profile> {
    return this.http
      .get<GithubUser>(`https://api.github.com/users/${encodeURIComponent(login)}`)
      .pipe(map(toProfile)); // MAP ONCE, at the edge
  }
}

function toProfile(user: GithubUser): Profile {
  return {
    login: user.login,
    name: user.name ?? user.login,
    repos: user.public_repos,
    joined: new Date(user.created_at).getFullYear(),
  };
}
```

## Key points

- **The demo calls `api.github.com` from your browser.** Measured: searching "angular" showed the profile, its repo and follower counts, and the `x-ratelimit-remaining` header.
- **GitHub's rules** (from its REST API docs): CORS is allowed from **any origin** (`Access-Control-Allow-Origin: *`), no key is needed, and unauthenticated requests are limited to **60 an hour per IP**. Over the limit you get **403 or 429**. The `x-ratelimit-*` headers are listed in `Access-Control-Expose-Headers`, which is why the demo can read one.
- **Handle every outcome**, measured in the tests by faking GitHub's answers:

  | GitHub answers  | The demo shows                                    |
  | --------------- | ------------------------------------------------- |
  | 200             | the profile card                                  |
  | 404             | "No GitHub user called …"                         |
  | 403             | "GitHub rate limit reached: 60 requests an hour…" |
  | no response (0) | "Cannot reach GitHub. Check your connection."     |

- **Type only what you use.** The real response has about 30 fields; the interface lists 7. Remember the type is not checked at runtime (lesson "GET, POST, PUT, PATCH, DELETE").
- **Map at the edge**, in the [[service|service]]: snake_case names, `null` names and date strings are fixed once, and [[component|components]] get a clean `Profile`.
- **`encodeURIComponent`** for values inside the path, so a `/` or `?` in user input can't change the URL.
- **Secret keys never go in Angular code.** Everything in the [[bundle|bundle]] is public. For an API that needs a secret, call your own backend, and let it call the API.

## Say it like this

"A real API is called the same way, just with a full URL, but three things change. The response isn't my shape, so I type only the fields I use and map them to my own model inside the service. The API must allow CORS, like GitHub, which allows any origin. And public APIs have rate limits: GitHub allows 60 unauthenticated requests an hour and then answers 403 or 429, so I show a clear message for that, for 404 and for status 0. Secret keys never go in Angular code."
