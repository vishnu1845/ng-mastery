## Definition

**Params inheritance** decides whether a child [[route|route]] sees its **parent routes' params and data**. Since **Angular 22** the default **`paramsInheritanceStrategy` is `'always'`**: every route gets all params and data from the routes above it, so a tab under `users/:id` can read `id` directly. Before v22 the default was **`'emptyOnly'`**: a child inherited only if its path was `''` or its parent had no [[component|component]].

## Example

```ts
export const routes: Routes = [
  {
    path: 'users/:id',
    component: UserShell,
    children: [
      { path: 'profile', component: ProfileTab }, // no :id in its own path
      { path: 'posts', component: PostsTab },
    ],
  },
];

export class ProfileTab {
  readonly id = input<string>(); // Angular 22: the parent's :id
}
```

```ts
// the pre-v22 behavior, if an app depends on it
provideRouter(routes, withRouterConfig({ paramsInheritanceStrategy: 'emptyOnly' }));
```

## Key points

- **Measured in the demo** (this site uses the v22 default):

  | URL               | `id` input | `route.params` | `route.parent.params` |
  | ----------------- | ---------- | -------------- | --------------------- |
  | `users/2/profile` | "2"        | `{ id: '2' }`  | `{ id: '2' }`         |
  | `users/5/profile` | "5"        | `{ id: '5' }`  | `{ id: '5' }`         |

  The tab's own path is just `profile`, yet its params contained the parent's `id`.

- **Measured in test apps** (`users/:id` with `data: { section: 'users' }`, children `''` and `posts`):

  | Strategy                 | URL                         | Child's params | Child's data           |
  | ------------------------ | --------------------------- | -------------- | ---------------------- |
  | `'always'` (v22 default) | `/users/2/posts`            | `{ id: '2' }`  | `{ section: 'users' }` |
  | `'emptyOnly'` (old)      | `/users/2/posts`            | `{}`           | `{}`                   |
  | `'emptyOnly'`            | `/users/2` (the `''` child) | `{ id: '2' }`  | `{ section: 'users' }` |

- **Data is inherited too**, all the way down. This lesson's own route had inherited data keys **`topic, lesson`** from the routes above it in this site. With input binding, a child input named like a parent's data key gets filled.
- **Upgrading to v22:** code that read `route.parent.params` still works. Code that relied on a child _not_ seeing a parent's param (or data with the same key) may change; set `'emptyOnly'` to keep the old behavior while you check.
- **The child's own values win** over inherited ones with the same name.

## Say it like this

"Params inheritance decides whether a child route sees its parents' params and data. Since Angular 22 the default is 'always', so a profile tab under users/:id can read id directly, even as an input. Before v22 the default was 'emptyOnly': only an empty-path child, or one under a componentless parent, inherited. In my demo the profile tab's own params contained the parent's id, and in a test app with emptyOnly the same tab got an empty object. Data is inherited the same way, and the child's own values win."
