## Definition

An **API service** puts every request for one resource in one [[service|service]]. [[component|Components]] call methods like `api.list()` and never see a URL or [[http-client|`HttpClient`]]. The **base URL** comes from one place, an [[injection-token|`InjectionToken`]] or the environment file, so it can change per environment without touching the code.

## Example

```ts
// users-api.ts
export const API_URL = new InjectionToken<string>('API_URL', { factory: () => 'api' });

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/users`;

  list(city?: string): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl, { params: city ? { q: city } : {} });
  }

  get(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }
}

// app.config.ts: per environment (topic 03)
providers: [{ provide: API_URL, useValue: environment.apiUrl }];

// the component: no URL, no HttpClient
users = toSignal(inject(UsersApi).list(), { initialValue: [] });
```

## Key points

- **Measured in the demo:** the same `UserList` component, two [[provider|providers]]:

  | Provider                                        | "Load users" showed                   |
  | ----------------------------------------------- | ------------------------------------- |
  | the real `UsersApi` (root)                      | the 8 users from `GET api/users`      |
  | `{ provide: UsersApi, useClass: FakeUsersApi }` | the 2 fake users, with **no request** |

  The component did not change. That is what makes it easy to test.

- **Why a service:**
  - **One place** for URLs, params and response types. An endpoint changes once, not in ten components.
  - **Easy to fake** in tests and demos, as above.
  - **Return the [[observable|Observable]]**, don't subscribe in the service. The caller decides: [[async-pipe|`async` pipe]], `toSignal()`, or chaining with [[switch-map|`switchMap`]].
- **Base URL:** an `InjectionToken` with a `factory` has a default and needs no provider. Override it in `app.config.ts` with the value from the environment file, or in a test with any URL.
- **Map at the edge:** if the API's shape is awkward (snake_case, nested), convert it inside the service with `map()`, so the app works with clean types (lesson "A real API").
- In this site's code, `@Service()` is Angular 22's shorter form of `@Injectable({ providedIn: 'root' })` (topic 15).

## Say it like this

"I put all requests for a resource in one API service. Components call methods like list or get and never see a URL or HttpClient. The service returns Observables and doesn't subscribe, so the caller can use the async pipe, toSignal or switchMap. The base URL comes from an InjectionToken set from the environment. In my demo the same component showed real users with the real service, and fake ones with no request when I provided a fake class."
