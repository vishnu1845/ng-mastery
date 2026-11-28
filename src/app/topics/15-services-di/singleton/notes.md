## Definition

A **singleton [[service|service]]** has **one instance for the entire app**. `@Service()` (or `@Injectable({ providedIn: 'root' })`) registers the service in the **root [[injector|injector]]**, which creates it once and hands the same instance to everyone. It is also **[[tree-shaking|tree-shakable]]**: removed from the [[bundle|bundle]] if nothing uses it.

## Example

```ts
@Service()
export class LikeStore {
  readonly likes = signal(0);
}

// both components get the very same LikeStore
export class LikeButton {
  protected readonly store = inject(LikeStore);
}
export class LikeTotal {
  protected readonly store = inject(LikeStore);
}
```

## Key points

- **Measured in the demo:**
  - Both widgets point to `LikeStore #1`.
  - **Destroy and recreate** gave new widgets (`LikeButton #2`), but still `LikeStore #1`, and the likes stayed.
  - Opening another lesson and coming back gave `LikeButton #3`, still `LikeStore #1` with the same likes. A root service lives as long as the app.
- **Created lazily.** The store was created about half a second after the page loaded, when the first widget injected it, not when the app started.
- **Lazy-loaded code shares it.** Every lesson on this site is a separately loaded chunk, and they all reach the same root instance.
- **Tree-shakable:** a root service is only in the bundle if some code imports and injects it. A class listed in an app-level `providers` array is always bundled, used or not.
- **Its state is app-wide.** Data a user enters stays until a full page reload, which is what we want for a cart or a logged-in user. It's wrong for state that belongs to one screen; use a [[component|component]]-level [[provider|provider]] for that (next lesson).
- **[[ssr|SSR]]:** the server builds a fresh app for every request, so a root service is never shared between two users' requests.

## Say it like this

"A singleton service has one instance for the whole app. With @Service, or @Injectable with providedIn root, Angular registers it in the root injector, creates it the first time someone injects it, and gives everyone that same instance, including lazy-loaded parts of the app. It lives as long as the app, so state in it survives navigation, which is great for things like the logged-in user or a cart. It's also tree-shakable: if nothing injects it, it isn't in the bundle. For state that belongs to a single screen or component, I provide the service at component level instead."
