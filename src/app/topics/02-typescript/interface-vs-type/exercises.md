# Predict: The same name twice

What happens when you run this?

## Code

```ts
interface Hero {
  name: string;
}
interface Hero {
  power: number;
}

const hero: Hero = { name: 'Genos' };
console.log(hero.name);

export {};
```

## Answers

- [ ] The console shows `Genos`
- [ ] An error: `Hero` exists twice
- [x] An error: `power` is missing

## Checks

- compiler says "TS2741"

## Why

Two interfaces with the same name are **merged** into one, so `Hero` needs both fields. With `type`, the second one would be the error. Libraries use merging so that you can add to their types.
