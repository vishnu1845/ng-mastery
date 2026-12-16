## Definition

`@if` shows a block of the [[template|template]] **only when a condition is true**. `@else if` and `@else` handle the other cases. When the condition is false, the block is **not hidden, it is removed from the [[dom|DOM]]**.

`@if`, `@for` and `@switch` are Angular's **built-in control flow** (v17+). They are part of the template syntax, so there is nothing to import.

## Example

<!-- prettier-ignore -->
```html
@if (loading()) {
  <p>Checking your account…</p>
} @else if (user(); as user) {
  <p>Hi {{ user.name }}</p>
} @else {
  <p>You are not logged in.</p>
}
```

`as user` saves the result of the condition in a template variable. Inside the block, `user` is the logged-in user and can't be `null`.

## Key points

- Only **one branch** exists in the DOM at a time. When the branch changes, Angular destroys the old elements and [[component|components]] and creates the new ones.
- `@if` **removes**, `[hidden]` only **hides**. An element removed by `@if` loses its state (typed text, scroll position), and components inside it are destroyed. The demo shows both.

|                    | `@if`                                    | `[hidden]`                          |
| ------------------ | ---------------------------------------- | ----------------------------------- |
| When false         | Removed from the DOM                     | Stays in the DOM with `hidden`      |
| Components inside  | Destroyed, created again next time       | Stay alive                          |
| Typed text, scroll | Lost                                     | Kept                                |
| Use it for         | Things that may never show, heavy blocks | Small things that toggle very often |

- `as` works on `@if` and on `@else if`. It is the clean way to read a [[signal|signal]] once and get a non-null value: `@if (user(); as user)`.
- The condition is narrowed by [[typescript|TypeScript]] only for **plain properties and variables**. `@if (user())` followed by `user().name` still reports "possibly null", because `user()` is a function call. Use `as`.
- Forgot the `()` on a signal? `@if (user)` is always true. Angular 22 stops the build with **TS2774** and warns with **NG8109** (_user is a function and should be invoked_).
- `[hidden]` gotcha: any CSS `display` rule on the element beats the `hidden` attribute. The demo needs `.field[hidden] { display: none }` for that reason.

## Say it like this

**Q: How does @if work, and how is it different from [hidden]?**

"@if creates its block in the DOM when the condition is true and removes it, destroying any components inside, when it becomes false. [hidden] only hides the element and keeps it in the DOM. I chain cases with @else if and @else, and with as I save the value, like @if (user(); as user)."
