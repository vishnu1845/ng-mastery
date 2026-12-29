# Predict: touched or dirty?

You type "Z" into the empty box and stay in it. What does the page show?

## Code

```ts
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <label>Name <input name="name" [(ngModel)]="name" #field="ngModel" /></label>
    <p>dirty: {{ field.dirty }}, touched: {{ field.touched }}</p>
  `,
})
export class App {
  name = signal('');
}
```

## Answers

- [ ] dirty: true, touched: true
- [x] dirty: true, touched: false
- [ ] dirty: false, touched: true

## Checks

- type "Z" in "Name" | see "dirty: true, touched: false" | leave "Name" | see "dirty: true, touched: true"

## Why

**Dirty** means the reader changed the value. **Touched** means the reader left the field. Use `dirty` to ask "are there unsaved changes?", and `touched` to decide when to show an error.
