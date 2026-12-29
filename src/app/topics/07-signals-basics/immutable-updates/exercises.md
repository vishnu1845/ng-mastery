# Fix: The team that stays small

Click "Recruit": the name is in the list, but the page still says "Members: 1". Fix `recruit()`.

## Code

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Members: {{ size() }}</p>
    <ul>
      @for (name of team(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
    <button (click)="recruit()">Recruit</button>
  `,
})
export class App {
  team = signal(['Luffy']);
  size = computed(() => this.team().length);

  recruit() {
    this.team().push('Zoro');
    this.team.set(this.team());
  }
}
```

## Solution

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p>Members: {{ size() }}</p>
    <ul>
      @for (name of team(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
    <button (click)="recruit()">Recruit</button>
  `,
})
export class App {
  team = signal(['Luffy']);
  size = computed(() => this.team().length);

  recruit() {
    this.team.update((team) => [...team, 'Zoro']);
  }
}
```

## Checks

- "Recruit" adds the name and the count | click "Recruit" | see "Zoro" | see "Members: 2"
- The old array is not changed | code has no ".push("

## Hint

The signal compares arrays by reference: the same array means "nothing changed". Make a new one: `[...team, 'Zoro']`.

## Why

`push()` changed the inside of the same array, so `set()` saw the same reference and told nobody. A new array is a new reference, and `size` works itself out again.

# Predict: The change that shows up later

What does the console show?

## Code

```ts
import { computed, signal } from '@angular/core';

const ninja = signal({ name: 'Naruto', village: { name: 'Konoha' } });
const label = computed(() => `${ninja().name} from ${ninja().village.name}`);

console.log(label());

ninja().village.name = 'Suna';
console.log(label());

ninja.update((old) => ({ ...old, name: 'Gaara' }));
console.log(label());
```

## Answers

- [ ] Naruto from Konoha, Naruto from Suna, Gaara from Suna
- [x] Naruto from Konoha, Naruto from Konoha, Gaara from Suna
- [ ] Naruto from Konoha, Naruto from Konoha, Gaara from Konoha

## Checks

- log "Naruto from Konoha, Naruto from Konoha, Gaara from Suna"

## Why

The second line changes the object from the inside, so the signal tells nobody and `label` keeps its saved text. The change is still there, and it shows up when something else updates the signal. That is what makes this bug so confusing.
