# Predict: Two values in one input

The HTML said "Pune", then somebody typed "Mumbai" (the last line of code does the same). What does the console show?

## Code

```ts
const input = document.createElement('input');

input.setAttribute('value', 'Pune');
input.value = 'Mumbai';

console.log(input.getAttribute('value'), input.value);

export {};
```

## Answers

- [ ] Mumbai Mumbai
- [ ] Pune Pune
- [x] Pune Mumbai

## Checks

- log "Pune Mumbai"

## Why

The **attribute** is what the HTML said at the start, and it stays. The **property** is what the input holds now. That is why Angular's `[value]` sets the property: it is the one people see.
