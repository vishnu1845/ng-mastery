# Write: Keep the type

`first()` works for every list, but it forgets what is in it: the result is `unknown`. Make the function generic, so `toUpperCase()` compiles.

## Code

```ts
function first(list: unknown[]): unknown {
  return list[0];
}

console.log(first(['nami', 'robin']).toUpperCase());
console.log(first([7, 8]).toFixed(1));

export {};
```

## Solution

```ts
function first<T>(list: T[]): T {
  return list[0];
}

console.log(first(['nami', 'robin']).toUpperCase());
console.log(first([7, 8]).toFixed(1));

export {};
```

## Checks

- Text stays text, a number stays a number | log "NAMI, 7.0"
- The function is generic | code has "first<T>"

## Hint

`function first<T>(list: T[]): T`. Read it as: "whatever goes in, comes out".

## Why

`T` is a placeholder that TypeScript fills in at every call. You see the same idea in `signal<T>()`, `http.get<T>()` and `Observable<T>`.
