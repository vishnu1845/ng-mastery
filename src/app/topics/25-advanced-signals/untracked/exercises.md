# Predict: Read, but don't follow

You click "User" once, then "Theme" once. What does the console show?

## Code

```ts
import { Component, effect, signal, untracked } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <button (click)="user.set('Goku')">User</button>
    <button (click)="theme.set('dark')">Theme</button>
  `,
})
export class App {
  user = signal('Krillin');
  theme = signal('light');

  constructor() {
    effect(() => console.log(this.user(), untracked(this.theme)));
  }
}
```

## Answers

- [x] Krillin light, Goku light
- [ ] Krillin light, Goku light, Goku dark
- [ ] Krillin light, Goku dark

## Checks

- click "User" | click "Theme" | log "Krillin light, Goku light"

## Why

`untracked()` reads the value without becoming a reader of the signal. So a new theme alone doesn't run the effect. The next time the user changes, the effect sees the newest theme.
