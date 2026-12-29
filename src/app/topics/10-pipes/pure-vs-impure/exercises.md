# Predict: Push into a piped array

You click "Add". What does the page say after that?

## Code

```ts
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'size' })
export class SizePipe implements PipeTransform {
  transform(list: string[]): number {
    return list.length;
  }
}

@Component({
  selector: 'app-root',
  imports: [SizePipe],
  template: `
    <p>Pipe: {{ list | size }}, length: {{ list.length }}</p>
    <button (click)="list.push('Ino')">Add</button>
  `,
})
export class App {
  list = ['Shikamaru', 'Choji'];
}
```

## Answers

- [ ] Pipe: 3, length: 3
- [x] Pipe: 2, length: 3
- [ ] Pipe: 2, length: 2

## Checks

- click "Add" | see "Pipe: 2, length: 3"

## Why

A pipe is **pure** by default: Angular calls it again only when its input is a new value. `push()` changed the same array, so the pipe never ran again. The fix is a new array, `this.list = [...this.list, 'Ino']`, not `pure: false`.
