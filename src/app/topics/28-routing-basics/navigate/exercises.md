# Write: Go home after saving

After "Save", the page should go to `/done` from the class, not from a link.

## Code

```ts
import { Component, inject } from '@angular/core';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-done', template: `<p>Saved. Well done!</p>` })
export class Done {}

export const appConfig = {
  providers: [provideRouter([{ path: 'done', component: Done }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <button (click)="save()">Save</button>
    <router-outlet />
  `,
})
export class App {
  private readonly router = inject(Router);

  save() {}
}
```

## Solution

```ts
import { Component, inject } from '@angular/core';
import { provideRouter, Router, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-done', template: `<p>Saved. Well done!</p>` })
export class Done {}

export const appConfig = {
  providers: [provideRouter([{ path: 'done', component: Done }])],
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <button (click)="save()">Save</button>
    <router-outlet />
  `,
})
export class App {
  private readonly router = inject(Router);

  save() {
    this.router.navigate(['/done']);
  }
}
```

## Checks

- "Save" opens the page | click "Save" | address is "/done" | see "Well done!"

## Hint

`navigate()` takes an array with the pieces of the address, `navigateByUrl()` takes the whole address as one text.

## Why

`navigate(['/heroes', id])` puts the pieces together and escapes them. Both return a Promise that tells you whether the navigation worked: a guard may have said no.
