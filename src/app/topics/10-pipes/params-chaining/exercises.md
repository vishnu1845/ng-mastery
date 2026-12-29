# Write: Two decimals, then capitals

Show the weight with exactly **two** decimals (`3.10 kg`), and the day in **capital letters** (`SUNDAY`). The day needs two pipes.

## Code

```ts
import { DatePipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [DatePipe, DecimalPipe, UpperCasePipe],
  template: `
    <p>{{ weight }} kg</p>
    <p>{{ day }}</p>
  `,
})
export class App {
  weight = 3.1;
  day = new Date(2027, 0, 31);
}
```

## Solution

```ts
import { DatePipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [DatePipe, DecimalPipe, UpperCasePipe],
  template: `
    <p>{{ weight | number: '1.2-2' }} kg</p>
    <p>{{ day | date: 'EEEE' | uppercase }}</p>
  `,
})
export class App {
  weight = 3.1;
  day = new Date(2027, 0, 31);
}
```

## Checks

- The weight has two decimals | see "3.10 kg"
- The day is in capital letters | see "SUNDAY"

## Hint

A pipe's parameter comes after a colon: `number: '1.2-2'` means at least 1 digit before the point, and 2 to 2 after it. The full day name is `'EEEE'`.

## Why

Pipes run from left to right: `date` makes a text, and `uppercase` gets that text. The other way round fails, because `uppercase` can't work with a `Date`.
