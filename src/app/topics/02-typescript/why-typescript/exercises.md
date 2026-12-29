# Fix: A bug found before the first run

The price shows `NaN`. TypeScript already knows why: read its message, and fix the typo.

## Code

```ts
const ramen = { title: 'Ramen', price: 90 };

function withTax(item: { title: string; price: number }) {
  return item.prise * 1.1;
}

console.log(withTax(ramen).toFixed(0));

export {};
```

## Solution

```ts
const ramen = { title: 'Ramen', price: 90 };

function withTax(item: { title: string; price: number }) {
  return item.price * 1.1;
}

console.log(withTax(ramen).toFixed(0));

export {};
```

## Checks

- The price with tax is right | log "99"

## Hint

Press Run and read the red line. TypeScript even suggests the right name.

## Why

In JavaScript, `item.prise` is just `undefined`, and `undefined * 1.1` is `NaN`: you find it when a customer does. TypeScript checks the name while you type.
