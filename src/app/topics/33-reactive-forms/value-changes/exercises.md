# Predict: Set the value quietly

You click both buttons, first "Loud", then "Quiet". What does the console show?

## Code

```ts
import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="city.setValue('Tokyo')">Loud</button>
    <button (click)="city.setValue('Kyoto', { emitEvent: false })">Quiet</button>
  `,
})
export class App {
  city = new FormControl('Pune');

  constructor() {
    this.city.valueChanges.subscribe((city) => console.log(city));
  }
}
```

## Answers

- [ ] Pune, Tokyo, Kyoto
- [ ] Tokyo, Kyoto
- [x] Tokyo

## Checks

- click "Loud" | click "Quiet" | log "Tokyo"

## Why

`valueChanges` sends only **changes**, so the start value never arrives. `{ emitEvent: false }` changes the control without telling anybody. You need it when a subscriber sets the same form again, or you get an endless loop.
