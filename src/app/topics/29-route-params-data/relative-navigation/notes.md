## Definition

**Relative navigation** builds the new URL from where a [[route|route]] is, instead of from the root. In code, pass **`relativeTo: this.route`** to `navigate()`; in a [[template|template]], a [[router-link|`routerLink`]] without a leading `/` is relative to **the route of the [[component|component]] that declares it**. **`..`** goes up one URL segment, like folders, and **`.`** is the current route.

## Example

```ts
// users/:id/posts → users/:id/profile
export class PostsTab {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  openProfile(): void {
    this.router.navigate(['../profile'], { relativeTo: this.route });
  }

  sortByNewest(): void {
    // same page, new query params
    this.router.navigate(['.'], { relativeTo: this.route, queryParams: { sort: 'new' } });
  }
}
```

```html
<!-- in PostsTab's template: relative to users/:id/posts -->
<a routerLink="../profile">Profile</a>
```

## Key points

- **Measured in the demo:** from `users/2/posts`, inside `PostsTab`:

  | Call                                                  | Landed on               | Page            |
  | ----------------------------------------------------- | ----------------------- | --------------- |
  | `navigate(['../profile'], { relativeTo: route })`     | `users/2/profile`       | Profile tab     |
  | `navigate(['profile'], { relativeTo: route })`        | `users/2/posts/profile` | ❌ No such page |
  | `navigate(['profile'], { relativeTo: route.parent })` | `users/2/profile`       | Profile tab     |
  | `navigate(['../../3/posts'], { relativeTo: route })`  | `users/3/posts`         | User 3, posts   |
  | `navigate(['../..'], { relativeTo: route })`          | **`users`**             | ❌ No such page |

- **`..` goes up one URL segment, not one route.** `users/:id` is one route with two segments, so `../..` from `users/2/posts` left `users`, not the lesson's start page.
- **`'profile'` means "a child of me"**, `'../profile'` means "a sibling of me". The second row is the common mistake.
- **Links resolve from where they are declared.** A `routerLink="users/2"` in the lesson's own template went to `…/relative-navigation/users/2`, even while a deeper page was open.
- **Without `relativeTo`, `navigate()` starts from the root** (topic 28): `navigate(['profile'])` would go to `/profile`.
- **Why bother:** a feature that only uses relative paths can be moved under another URL (`/admin/users` instead of `/users`) without changing its code.

## Say it like this

**Q: How does relative navigation work in Angular?**

"Relative navigation builds the new URL from the current route, not from the root. In code I pass relativeTo: this.route; in a template, a routerLink without a leading slash is relative. Two dots go up one level. Relative paths let me move a whole feature to a new URL without changing its links."
