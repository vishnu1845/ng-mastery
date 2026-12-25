## Task

Deleting feels slow because the row waits for the server. Make it **optimistic**: remove the row at once, then send `DELETE /api/notes/:id`. If the server refuses, put the row back **in the same place** and show **Could not delete "Secret plan"**.

## Starter

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface Note {
  id: number;
  text: string;
}

@Component({
  selector: 'app-root',
  template: `
    <ul>
      @for (note of notes(); track note.id) {
        <li>
          {{ note.text }}
          <button [attr.aria-label]="'Delete ' + note.text" (click)="remove(note)">Delete</button>
        </li>
      }
    </ul>
    <p class="error">{{ error() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly error = signal('');
  readonly notes = signal<Note[]>([
    { id: 1, text: 'Train' },
    { id: 2, text: 'Secret plan' },
    { id: 3, text: 'Buy ramen' },
  ]);

  remove(note: Note): void {
    this.http.delete(`/api/notes/${note.id}`).subscribe(() => {
      this.notes.update((notes) => notes.filter((item) => item.id !== note.id));
    });
  }
}
```

## Solution

```ts
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface Note {
  id: number;
  text: string;
}

@Component({
  selector: 'app-root',
  template: `
    <ul>
      @for (note of notes(); track note.id) {
        <li>
          {{ note.text }}
          <button [attr.aria-label]="'Delete ' + note.text" (click)="remove(note)">Delete</button>
        </li>
      }
    </ul>
    <p class="error">{{ error() }}</p>
  `,
})
export class App {
  private readonly http = inject(HttpClient);

  readonly error = signal('');
  readonly notes = signal<Note[]>([
    { id: 1, text: 'Train' },
    { id: 2, text: 'Secret plan' },
    { id: 3, text: 'Buy ramen' },
  ]);

  remove(note: Note): void {
    const index = this.notes().indexOf(note);
    this.error.set('');
    this.notes.update((notes) => notes.filter((item) => item !== note));

    this.http.delete(`/api/notes/${note.id}`).subscribe({
      error: () => {
        this.notes.update((notes) => [...notes.slice(0, index), note, ...notes.slice(index)]);
        this.error.set(`Could not delete "${note.text}"`);
      },
    });
  }
}
```

## Hints

1. Change the list **before** you send the request. When it succeeds, there is nothing left to do.
2. Remember what you need to undo it: the note and its index.
3. Put it back with `[...notes.slice(0, index), note, ...notes.slice(index)]`. Don't restore a copy of the old list: another delete may have worked in the meantime.

## Why it works

Most requests succeed, so showing the result early makes an app feel instant. The price is a rollback, and here is the detail of a good answer: undo only **your** change. Restoring a saved copy of the whole list would bring back rows that other requests removed.
