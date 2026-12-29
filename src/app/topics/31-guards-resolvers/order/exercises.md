# Predict: Guards first, or data first?

What does the console show after the click?

## Code

```ts
import { Component } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';

const say = (text: string) => () => {
  console.log(text);
  return true;
};

@Component({ selector: 'app-page', template: `<p>Page</p>` })
export class Page {
  constructor() {
    console.log('page');
  }
}

export const appConfig = {
  providers: [
    provideRouter([
      {
        path: 'page',
        component: Page,
        resolve: { hero: say('resolver') },
        canActivate: [say('canActivate')],
        canMatch: [say('canMatch')],
      },
    ]),
  ],
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a routerLink="/page">Open</a>
    <router-outlet />
  `,
})
export class App {}
```

## Answers

- [ ] resolver, canMatch, canActivate, page
- [x] canMatch, canActivate, resolver, page
- [ ] canActivate, canMatch, resolver, page

## Checks

- click "Open" | see "Page" | log "canMatch, canActivate, resolver, page"

## Why

First "does this route fit?" (`canMatch`), then "may I enter?" (`canActivate`), then "get the data" (resolver), and only then the page. So no data is loaded for somebody who isn't allowed in. The order in the object means nothing.
