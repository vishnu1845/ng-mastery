# Predict: Which type did TypeScript pick?

Nobody wrote a type here. What does the compiler say?

## Code

```ts
let level = 7;

level = 'boss';

export {};
```

## Answers

- [ ] Nothing: `level` has no type, so everything fits
- [x] An error: a string doesn't fit into a `number`
- [ ] Nothing: `level` becomes `number | string`

## Checks

- compiler says "TS2322"

## Why

TypeScript **infers** the type from the first value: `let level = 7` means `number`, for good. So you write types where they help, on parameters and public APIs, and let the rest be inferred.
