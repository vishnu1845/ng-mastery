## Definition

[[signal-forms|Signal Forms]] validate with **rule functions** called inside the schema: **`required`**, **`email`**, **`min`**, **`max`**, **`minLength`**, **`maxLength`** and **`pattern`**. Each takes the field's path and an optional config: a **`message`**, or **`when`** to apply the rule only sometimes. Failures appear in the field's **`errors()`** [[signal|signal]] as an **array** of objects with a **`kind`** (`'required'`, `'minLength'`…) and the optional message.

## Example

```ts
readonly signup = form(this.model, (path) => {
  required(path.username, { message: 'Pick a username.' });
  minLength(path.username, 3);
  maxLength(path.username, 12);
  email(path.email, { message: 'Enter a valid email address.' });
  min(path.age, 18, { message: 'You must be 18 or older.' });
  pattern(path.code, /^[A-Z]{3}$/);
  required(path.company, { when: ({ valueOf }) => valueOf(path.isBusiness) });
});
```

<!-- prettier-ignore -->
```html
<input [formField]="signup.username" />
@if (signup.username().touched()) { @for (error of signup.username().errors(); track $index) {
  <p>{{ error.message ?? error.kind }}</p>
} }
```

## Key points

- **Measured in the demo** (one rule, one value):

  | Rule                                 | Value              | `errors()`                                                   |
  | ------------------------------------ | ------------------ | ------------------------------------------------------------ |
  | `required`                           | `'   '` (spaces)   | `[]`: spaces count                                           |
  | `required`                           | `false`            | **`[{ kind: 'required' }]`**: a boolean must be true         |
  | `required`                           | `0`                | `[]`                                                         |
  | `required`                           | `[]` (empty array) | **`[]`**: use `minLength(path, 1)` for arrays                |
  | `minLength(3)`                       | `''` / `'ab'`      | `[]` (empty is `required`'s job) / `[{ kind: 'minLength' }]` |
  | `email`                              | `'naruto@konoha'`  | `[]`                                                         |
  | `pattern(/[A-Z]{3}/)`                | `'ABCD'`           | **`[]`**: the RegExp is not anchored; write `^…$`            |
  | `min(18)`                            | `17`               | `[{ kind: 'min' }]`                                          |
  | `required(p, { message })`           | `''`               | `[{ kind: 'required', message: 'Pick a username.' }]`        |
  | `required(p, { when: () => false })` | `''`               | `[]`                                                         |

- **The rules also set native attributes:** the measured inputs got `required`, `minlength="3"`, `maxlength="12"`, `min="18"` and `max="120"`, which helps the browser and screen readers.
- **`errors()` is the field's own; `errorSummary()` includes its children:** on load the root had 0 own errors and 3 in its summary.
- **Errors are objects, not keys:** `{ kind, message }`. Put the user-facing text in the rule (`message`), and one shared [[component|component]] prints it.
- **Kinds are camelCase** (`minLength`, `maxLength`), unlike [[reactive-form|reactive forms]] (`minlength`).

## Say it like this

"In Signal Forms I add validation with rule functions inside the schema: required, email, min, max, minLength, maxLength and pattern. Each takes the field path and options like a message, or when to apply the rule conditionally. Errors come back as an array of objects with a kind and the message. My demo found some surprises: required rejects false but accepts an empty array, so I use minLength 1 for lists, and a RegExp pattern isn't anchored. The rules also set native attributes like required and minlength on the input."
