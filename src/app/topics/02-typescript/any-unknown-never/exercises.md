# Fix: any lets the bug through

The code compiles and crashes. Make the parameter `unknown`, and check the type **before** you use it. For anything that is not a text, return 0.

## Code

```ts
function lengthOf(value: any): number {
  return value.trim().length;
}

console.log(lengthOf('  Zoro '));
console.log(lengthOf(42));

export {};
```

## Solution

```ts
function lengthOf(value: unknown): number {
  return typeof value === 'string' ? value.trim().length : 0;
}

console.log(lengthOf('  Zoro '));
console.log(lengthOf(42));

export {};
```

## Checks

- A text gives its length, a number gives 0 | log "4, 0"
- There is no `any` | code has "unknown" | code has no "any"

## Hint

With `unknown`, TypeScript refuses `value.trim()` until you have proved that it is a string: `typeof value === 'string'`.

## Why

`any` switches the checks off, so the mistake shows up at run time. `unknown` also takes everything, but you must look before you touch it. Use it for data from outside: JSON, a form, `catch (error)`.
