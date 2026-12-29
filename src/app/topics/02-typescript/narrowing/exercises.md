# Write: Two kinds of answers

A result is either a hero or an error. Print the name or the message. TypeScript helps when you check `kind` first.

## Code

```ts
type Result = { kind: 'ok'; name: string } | { kind: 'error'; message: string };

function show(result: Result): string {
  return '???';
}

console.log(show({ kind: 'ok', name: 'Edward' }));
console.log(show({ kind: 'error', message: 'Not found' }));

export {};
```

## Solution

```ts
type Result = { kind: 'ok'; name: string } | { kind: 'error'; message: string };

function show(result: Result): string {
  return result.kind === 'ok' ? result.name : result.message;
}

console.log(show({ kind: 'ok', name: 'Edward' }));
console.log(show({ kind: 'error', message: 'Not found' }));

export {};
```

## Checks

- Each kind shows its own text | log "Edward, Not found"

## Hint

`result.name` exists only for one of the two kinds. After `result.kind === 'ok'`, TypeScript knows which one you have.

## Why

This is a **discriminated union**: one field with a fixed word tells the kinds apart. After the check, only the fields that really exist can be used, so you can't read a name from an error.
