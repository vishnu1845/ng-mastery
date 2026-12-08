## Definition

For rules the built-ins don't cover, **`validate(path, fn)`** runs your function with the field's context and expects back an **error** (`{ kind, message }`), several errors, or nothing. The context gives the field's **`value()`** and **`valueOf(otherPath)`**, so a rule can **compare fields**. **`validateTree(path, fn)`** validates a whole group and can aim each error at a child field with **`fieldTree`**. Rules are plain functions, and **`schema()`** + **`apply()`** package a set of them for reuse.

## Example

```ts
// A REUSABLE RULE: just a function that takes a path
export function noSpaces(path: SchemaPath<string>) {
  validate(path, ({ value }) =>
    /\s/.test(value()) ? { kind: 'noSpaces', message: 'Use no spaces.' } : undefined,
  );
}

// CROSS-FIELD: the confirm field reads its sibling
export function confirmMatches(path: SchemaPathTree<{ password: string; confirm: string }>) {
  validate(path.confirm, ({ value, valueOf }) =>
    value() && value() !== valueOf(path.password)
      ? { kind: 'mismatch', message: "The passwords don't match." }
      : undefined,
  );
}

// A TREE RULE: validate the group, put the error on one child
export function dateRange(path: SchemaPathTree<{ from: string; to: string }>) {
  validateTree(path, ({ value, fieldTreeOf }) =>
    value().to < value().from
      ? { kind: 'dateRange', message: 'Return before departure.', fieldTree: fieldTreeOf(path.to) }
      : undefined,
  );
}

// A SET OF RULES, APPLIED ANYWHERE
export const usernameRules = schema<string>((path) => {
  noSpaces(path);
  notOneOf(path, ['admin']);
});
form(model, (path) => {
  required(path.username);
  apply(path.username, usernameRules);
});
```

## Key points

- **Measured in the demo:**

  | Case                                               | Result                                                                      |
  | -------------------------------------------------- | --------------------------------------------------------------------------- |
  | username "kakashi sensei"                          | `noSpaces` "Use no spaces."                                                 |
  | username "ADMIN"                                   | `reserved` "\"ADMIN\" is reserved."                                         |
  | username "root user"                               | `noSpaces` only: "root user" isn't exactly "root"                           |
  | username ""                                        | `required` only: the custom rules skip empty values                         |
  | passwords "chidori1" / "chidori2"                  | `mismatch` on **confirm**; password `[]`; form invalid                      |
  | then change **password** to "chidori2"             | confirm's errors `[]`: re-checked, because the rule read `password`         |
  | trip from 2026-12-20 to 2026-12-10, `validateTree` | `dateRange` on **to**; the group's own `errors()` 0, its `errorSummary()` 1 |

- **Reactivity for free:** a rule re-runs whenever a [[signal|signal]] it read changes. Reading `valueOf(path.password)` is enough to re-check confirm when the password changes; there is no `updateValueAndValidity()`.
- **Return `undefined`** when valid. Return an array for several errors.
- **`validate` vs `validateTree`:** `validate` puts errors on the field it is attached to; `validateTree` can target children, useful for group rules whose message belongs next to one input.
- **Reuse:** a rule is a function you call; `schema()` groups rules, `apply()` attaches them to a path.

## Say it like this

"For custom rules I call validate with a function that gets the field context and returns an error object with a kind and message, or nothing. The context has valueOf for other fields, so cross-field rules are easy: in my demo, the confirm field read the password and showed a mismatch, and changing the password re-checked confirm automatically, because the rule had read that signal. validateTree validates a group and can aim the error at a child field. Rules are plain functions, so they're easy to reuse."
