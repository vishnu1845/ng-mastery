# Write: A pipe for initials

Finish the pipe, so `Monkey D. Luffy` becomes `MDL`.

## Code

```ts
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string): string {
    return name;
  }
}

@Component({
  selector: 'app-root',
  imports: [InitialsPipe],
  template: `
    <p>{{ 'Monkey D. Luffy' | initials }}</p>
    <p>{{ 'Rock Lee' | initials }}</p>
  `,
})
export class App {}
```

## Solution

```ts
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('');
  }
}

@Component({
  selector: 'app-root',
  imports: [InitialsPipe],
  template: `
    <p>{{ 'Monkey D. Luffy' | initials }}</p>
    <p>{{ 'Rock Lee' | initials }}</p>
  `,
})
export class App {}
```

## Checks

- Three words, three letters | see "MDL" | don't see "Monkey"
- It works for every name | see "RL"

## Hint

`split(' ')` gives the words, `word[0]` is the first letter, and `join('')` puts them together.

## Why

A pipe is a class with one method: `transform()` gets the value on the left of `|` and returns what the page shows. It is plain TypeScript, so it is easy to test without a page.
