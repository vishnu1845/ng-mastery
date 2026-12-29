# Write: Only these three words

`setSpeed` takes any string, so a typo goes unnoticed. Allow only `'slow'`, `'normal'` and `'fast'`. The wrong call then stops compiling: remove it.

## Code

```ts
type Speed = string;

function setSpeed(speed: Speed) {
  console.log('speed', speed);
}

setSpeed('fast');
setSpeed('fsat');

export {};
```

## Solution

```ts
type Speed = 'slow' | 'normal' | 'fast';

function setSpeed(speed: Speed) {
  console.log('speed', speed);
}

setSpeed('fast');

export {};
```

## Checks

- Only the right call is left | log "speed fast"
- The type lists the three words | code has "'slow'" | code has "'normal'" | code has no "= string"

## Hint

A type can be exact values, joined with `|`: `'a' | 'b'`.

## Why

A union of literal types is the lightest kind of enum: nothing of it is left in the JavaScript, and the editor suggests the three words. Most Angular APIs do this too, such as `'root'` or `'full' | 'prefix'`.
