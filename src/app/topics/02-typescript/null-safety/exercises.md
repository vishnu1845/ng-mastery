# Fix: The zero that turned into ten

The user set the volume to 0, and the app plays at 10. One operator is wrong.

## Code

```ts
interface Settings {
  volume?: number;
}

function volumeOf(settings?: Settings) {
  return settings?.volume || 10;
}

console.log(volumeOf({ volume: 0 }));
console.log(volumeOf({}));
console.log(volumeOf());

export {};
```

## Solution

```ts
interface Settings {
  volume?: number;
}

function volumeOf(settings?: Settings) {
  return settings?.volume ?? 10;
}

console.log(volumeOf({ volume: 0 }));
console.log(volumeOf({}));
console.log(volumeOf());

export {};
```

## Checks

- 0 stays 0, and missing values become 10 | log "0, 10, 10"

## Hint

`||` takes the right side for everything "falsy": `0`, `''`, `false`. You want it only when the value is **missing**.

## Why

`??` looks only at `null` and `undefined`. So 0, an empty text and `false` are kept as real answers. For default values, `??` is almost always the one you mean.
