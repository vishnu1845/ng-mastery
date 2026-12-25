## Task

`GET /api/shows?page=1&limit=3` answers `{ items, total }`. Show one page of names, the text **Page 1 of 3**, and "Previous" and "Next" buttons that are disabled at the ends.

## Starter

```ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Page {
  items: string[];
  total: number;
}

@Component({
  selector: 'app-root',
  template: `
    <ul></ul>
    <button>Previous</button>
    <button>Next</button>
    <p>Page 1 of ?</p>
  `,
})
export class App {
  readonly limit = 3;
}
```

## Solution

```ts
import { httpResource } from '@angular/common/http';
import { Component, computed, linkedSignal, signal } from '@angular/core';

interface Page {
  items: string[];
  total: number;
}

@Component({
  selector: 'app-root',
  template: `
    <ul>
      @for (name of current().items; track name) {
        <li>{{ name }}</li>
      }
    </ul>
    <button [disabled]="page() === 1" (click)="page.set(page() - 1)">Previous</button>
    <button [disabled]="page() >= pages()" (click)="page.set(page() + 1)">Next</button>
    <p>Page {{ page() }} of {{ pages() }}</p>
  `,
})
export class App {
  readonly limit = 3;
  readonly page = signal(1);

  private readonly request = httpResource<Page>(() => ({
    url: '/api/shows',
    params: { page: this.page(), limit: this.limit },
  }));

  /** The last page that arrived, so the list isn't empty while the next one loads. */
  readonly current = linkedSignal<Page | undefined, Page>({
    source: () => (this.request.hasValue() ? this.request.value() : undefined),
    computation: (page, previous) => page ?? previous?.value ?? { items: [], total: 0 },
  });
  readonly pages = computed(() => Math.ceil(this.current().total / this.limit));
}
```

## Hints

1. Only `page` is state. `httpResource<Page>(() => ({ url: '/api/shows', params: { page: this.page(), limit: 3 } }))` follows it.
2. The number of pages is `Math.ceil(total / limit)`: 7 shows with 3 per page make 3 pages.
3. While the next page loads, the resource has no value. Fall back to an empty list, or keep the last page.

## Why it works

The server sends only what is needed, and the client keeps one number. `Math.ceil` is the detail people forget: the last page is usually not full. Keeping the old page while the next one loads avoids a jump in the layout.
