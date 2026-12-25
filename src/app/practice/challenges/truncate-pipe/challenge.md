## Task

Write a `truncate` pipe: `{{ text | truncate: 10 }}` shows the first 10 characters and then `…`. Text that already fits stays as it is. Without a number the limit is **20**.

## Starter

```ts
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(text: string): string {
    return text;
  }
}

@Component({
  selector: 'app-root',
  imports: [TruncatePipe],
  template: `
    <p id="ten">{{ text | truncate }}</p>
    <p id="default">{{ text | truncate }}</p>
    <p id="short">{{ 'Zoro' | truncate }}</p>
  `,
})
export class App {
  readonly text = 'I am going to be the King of the Pirates!';
}
```

## Solution

```ts
import { Component, Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(text: string, limit = 20): string {
    return text.length > limit ? `${text.slice(0, limit)}…` : text;
  }
}

@Component({
  selector: 'app-root',
  imports: [TruncatePipe],
  template: `
    <p id="ten">{{ text | truncate: 10 }}</p>
    <p id="default">{{ text | truncate }}</p>
    <p id="short">{{ 'Zoro' | truncate }}</p>
  `,
})
export class App {
  readonly text = 'I am going to be the King of the Pirates!';
}
```

## Hints

1. The value before the `|` is the first parameter of `transform()`. What comes after the `:` is the second.
2. A default value makes the argument optional: `transform(text: string, limit = 20)`.
3. In the template, the first paragraph needs `truncate: 10`.

## Why it works

A pipe is pure by default: Angular calls `transform()` again only when the text or the limit changes, not on every render. That is the reason to use a pipe instead of calling a method in the template.
