# Fix: The wrong tool for a live filter

The list should filter again on **every** change of the text or the category. It answers only once, at the very end. Swap one function.

## Code

```ts
import { BehaviorSubject, forkJoin } from 'rxjs';

const text$ = new BehaviorSubject('');
const category$ = new BehaviorSubject('all');

forkJoin([text$, category$]).subscribe(([text, category]) => {
  console.log(text || 'everything', 'in', category);
});

text$.next('sword');
category$.next('weapons');
```

## Solution

```ts
import { BehaviorSubject, combineLatest } from 'rxjs';

const text$ = new BehaviorSubject('');
const category$ = new BehaviorSubject('all');

combineLatest([text$, category$]).subscribe(([text, category]) => {
  console.log(text || 'everything', 'in', category);
});

text$.next('sword');
category$.next('weapons');
```

## Checks

- It filters at the start and after each change | log "everything in all, sword in all, sword in weapons"

## Hint

You want the **latest** of both, again and again. One of the names says exactly that.

## Why

`forkJoin`: one answer when all are finished (several requests). `combineLatest`: a new answer on every change (filters, forms). `zip`: strict pairs (rare).
