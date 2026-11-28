## Definition

**Resolution modifiers** change **where `inject()` looks** and **what happens when nothing is found**: **`optional`** returns `null` instead of throwing, **`self`** looks only in the current element's [[injector|injector]], **`skipSelf`** starts at the parent, and **`host`** stops the search at the host [[component|component]].

## Example

```ts
inject(Logger, { optional: true }); // Logger | null, no NG0201
inject(Logger, { self: true }); // only this element's providers
inject(Logger, { skipSelf: true }); // start at the parent
inject(Logger, { host: true }); // stop at the host component

// 🕰 The decorator versions, for constructor injection
constructor(@Optional() @Self() logger: Logger) {}
```

## Key points

- **Measured in the demo** (the page provides `COLOR = 'page'`):

  | The child declares COLOR in | Child: plain | Child: `self` | Child: `skipSelf` | Directive in its view: `self` | Directive: `host` |
  | --------------------------- | ------------ | ------------- | ----------------- | ----------------------------- | ----------------- |
  | `providers`                 | 'child'      | 'child'       | **'page'**        | null                          | **null**          |
  | `viewProviders`             | 'child view' | 'child view'  | 'page'            | null                          | **'child view'**  |
  | nowhere                     | 'page'       | null          | 'page'            | null                          | null              |

- **`skipSelf`** is for asking the parent when the component provides the same token itself: a nested menu getting its parent menu, or a form group getting the outer group.
- **`host` only sees the host's `viewProviders`.** From the [[directive|directive]] in the child's [[template|template]], `host` found nothing when the child used `providers`, and found it with `viewProviders`. That is the classic `@Host()` pattern: a child directive that must find its container component, and nothing outside it.
- **`self` on a directive** is for "only if it's on this same element", like a validator directive checking for `NgControl` next to it.
- **Combine with `optional`.** `self`, `host` and `skipSelf` narrow the search, so add `optional: true` when not finding it is a valid case; otherwise the miss throws [NG0201](/errors/ng0201).

## Say it like this

"Resolution modifiers control where inject looks. optional returns null instead of throwing when nothing is found. self looks only in the current element's injector, skipSelf skips it and starts at the parent, which is how a nested component reaches its parent of the same type, and host stops the search at the host component. One detail I measured: from a directive in a component's template, host only found the value when the component declared it in viewProviders, not in providers. In older code these are the @Optional, @Self, @SkipSelf and @Host decorators on constructor parameters."
