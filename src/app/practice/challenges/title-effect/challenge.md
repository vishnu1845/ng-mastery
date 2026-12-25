## Task

Show the number of unread messages in the browser tab: `(3) Inbox`, and just `Inbox` when everything is read. The document title is outside Angular's templates, so this is a job for **effect()**.

## Starter

```ts
import { Component, computed, DOCUMENT, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (message of messages(); track message.id) {
      <p>
        {{ message.read ? '○' : '●' }} {{ message.from }}
        <button [disabled]="message.read" (click)="read(message.id)">Read</button>
      </p>
    }
    <button (click)="readAll()">Read all</button>
    <p>Unread: {{ unread() }}</p>
  `,
})
export class App {
  private readonly document = inject(DOCUMENT);

  readonly messages = signal([
    { id: 1, from: 'Kakashi', read: false },
    { id: 2, from: 'Sakura', read: false },
    { id: 3, from: 'Iruka', read: false },
  ]);
  readonly unread = computed(() => this.messages().filter((message) => !message.read).length);

  read(id: number): void {
    this.messages.update((messages) =>
      messages.map((message) => (message.id === id ? { ...message, read: true } : message)),
    );
  }

  readAll(): void {
    this.messages.update((messages) => messages.map((message) => ({ ...message, read: true })));
  }
}
```

## Solution

```ts
import { Component, computed, DOCUMENT, effect, inject, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    @for (message of messages(); track message.id) {
      <p>
        {{ message.read ? '○' : '●' }} {{ message.from }}
        <button [disabled]="message.read" (click)="read(message.id)">Read</button>
      </p>
    }
    <button (click)="readAll()">Read all</button>
    <p>Unread: {{ unread() }}</p>
  `,
})
export class App {
  private readonly document = inject(DOCUMENT);

  readonly messages = signal([
    { id: 1, from: 'Kakashi', read: false },
    { id: 2, from: 'Sakura', read: false },
    { id: 3, from: 'Iruka', read: false },
  ]);
  readonly unread = computed(() => this.messages().filter((message) => !message.read).length);

  constructor() {
    effect(() => {
      const unread = this.unread();
      this.document.title = unread ? `(${unread}) Inbox` : 'Inbox';
    });
  }

  read(id: number): void {
    this.messages.update((messages) =>
      messages.map((message) => (message.id === id ? { ...message, read: true } : message)),
    );
  }

  readAll(): void {
    this.messages.update((messages) => messages.map((message) => ({ ...message, read: true })));
  }
}
```

## Hints

1. Create the effect in the constructor: `effect(() => { … })`.
2. Whatever signal you read inside becomes a dependency: read `this.unread()`.
3. ``this.document.title = unread ? `(${unread}) Inbox` : 'Inbox';``

## Why it works

The effect runs once at the start and again whenever `unread` changes. Because it reads the `computed()` and not the whole list, marking an already read message changes nothing and the effect stays quiet.
