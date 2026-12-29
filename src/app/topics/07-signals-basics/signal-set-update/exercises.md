# Write: A volume button

`Louder` adds 1 to the volume, and `Mute` sets it to 0. Use `update()` where the new value depends on the old one, and `set()` where it does not.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Volume: {{ volume() }}</p>
    <button (click)="louder()">Louder</button>
    <button (click)="mute()">Mute</button>
  `,
})
export class App {
  volume = signal(5);

  louder() {}

  mute() {}
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Volume: {{ volume() }}</p>
    <button (click)="louder()">Louder</button>
    <button (click)="mute()">Mute</button>
  `,
})
export class App {
  volume = signal(5);

  louder() {
    this.volume.update((volume) => volume + 1);
  }

  mute() {
    this.volume.set(0);
  }
}
```

## Checks

- "Louder" adds 1 every time | click "Louder" 3 times | see "Volume: 8" | code has ".update("
- "Mute" goes to 0 | click "Louder" | click "Mute" | see "Volume: 0" | code has ".set(0)"

## Hint

`update()` takes a function: it gets the old value and returns the new one. `set()` takes the new value itself.

## Why

`update()` says "one more than before", `set()` says "exactly this". Both tell everyone who reads the signal that it changed.

# Predict: Set, update, set

What does the console show?

## Code

```ts
import { signal } from '@angular/core';

const chakra = signal(1);

chakra.set(5);
chakra.update((value) => value * 2);
chakra.set(chakra() + 1);

console.log(chakra());
```

## Answers

- [ ] 2
- [ ] 6
- [x] 11
- [ ] 10

## Checks

- log "11"

## Why

`set(5)` replaces the value, `update()` doubles it to 10, and the last line reads 10 and sets 11. Setting and reading a signal happen at once, so each line sees the result of the line before.
