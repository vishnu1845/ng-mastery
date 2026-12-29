# Write: Don't lose the text

Leaving the editor with unsaved text must not work. Write the guard: it asks the page's `isDirty()`, and stays when that is true.

## Code

```ts
import { Component, signal } from '@angular/core';
import { CanDeactivateFn, provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-editor',
  template: `<label>Story <input (input)="isDirty.set(true)" /></label>
    <button (click)="isDirty.set(false)">Save</button>`,
})
export class Editor {
  readonly isDirty = signal(false);
}

const unsavedGuard: CanDeactivateFn<Editor> = () => true;

@Component({ selector: 'app-home', template: `<p>Home page</p>` })
export class Home {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: 'edit', component: Editor, canDeactivate: [unsavedGuard] },
      { path: 'home', component: Home },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/edit">Edit</a>
    <a routerLink="/home">Home</a>
    <router-outlet />
  `,
})
export class App {}
```

## Solution

```ts
import { Component, signal } from '@angular/core';
import { CanDeactivateFn, provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-editor',
  template: `<label>Story <input (input)="isDirty.set(true)" /></label>
    <button (click)="isDirty.set(false)">Save</button>`,
})
export class Editor {
  readonly isDirty = signal(false);
}

const unsavedGuard: CanDeactivateFn<Editor> = (editor) => !editor.isDirty();

@Component({ selector: 'app-home', template: `<p>Home page</p>` })
export class Home {}

export const appConfig = {
  providers: [
    provideRouter([
      { path: 'edit', component: Editor, canDeactivate: [unsavedGuard] },
      { path: 'home', component: Home },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/edit">Edit</a>
    <a routerLink="/home">Home</a>
    <router-outlet />
  `,
})
export class App {}
```

## Checks

- Without changes you can leave | click "Edit" | click "Home" | see "Home page"
- With unsaved text you stay | click "Edit" | type "Once upon" in "Story" | click "Home" | address is "/edit"
- After "Save" you can leave again | click "Edit" | type "Once upon" in "Story" | click "Save" | click "Home" | see "Home page"

## Hint

The guard's first argument is the component that is open now. Return `true` to let the reader go.

## Why

The guard gets the living component, so it can ask it anything. In a real app you would show a dialog and return its answer, also as a Promise. Closing the tab is another event: `beforeunload`.
