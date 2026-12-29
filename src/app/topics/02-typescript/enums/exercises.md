# Predict: What is inside an enum?

What does the console show?

## Code

```ts
enum Rank {
  Genin,
  Chunin,
  Jonin,
}

console.log(Rank.Jonin, Rank[0]);

export {};
```

## Answers

- [ ] Jonin Genin
- [x] 2 Genin
- [ ] 3 undefined

## Checks

- log "2 Genin"

## Why

Without values, an enum counts from 0. It is also a real object in the JavaScript that works both ways: name to number, and number to name. A union like `'genin' | 'chunin'` needs no code at all, so many teams prefer it.
