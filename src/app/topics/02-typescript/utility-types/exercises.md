# Write: Change only some fields

`update()` should take **some** fields of the hero, not all. Use a utility type instead of writing a second interface.

## Code

```ts
interface Hero {
  id: number;
  name: string;
  power: number;
}

function update(hero: Hero, changes: Hero): Hero {
  return { ...hero, ...changes };
}

const goku: Hero = { id: 1, name: 'Goku', power: 9000 };
console.log(JSON.stringify(update(goku, { power: 9001 })));

export {};
```

## Solution

```ts
interface Hero {
  id: number;
  name: string;
  power: number;
}

function update(hero: Hero, changes: Partial<Hero>): Hero {
  return { ...hero, ...changes };
}

const goku: Hero = { id: 1, name: 'Goku', power: 9000 };
console.log(JSON.stringify(update(goku, { power: 9001 })));

export {};
```

## Checks

- Only the power changes | log '{"id":1,"name":"Goku","power":9001}'
- It uses a utility type | code has "Partial<Hero>"

## Hint

The type that makes every field optional is called `Partial`.

## Why

`Partial<Hero>` is made from `Hero`, so it follows when the interface changes. Its friends: `Pick<Hero, 'name'>` takes some fields, `Omit<Hero, 'id'>` leaves some out. `Omit` is handy for "create", where the server gives the id.
