# Fix: inject() after an await

The first `inject()` works, the second one throws NG0203. Change `load()`, so both services are asked for at the right moment.

## Code

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Api {
  load = async () => 'Totoro';
}

@Service()
export class Log {
  write = (text: string) => console.log('log:', text);
}

@Component({
  selector: 'app-root',
  template: `<p>{{ film() }}</p>`,
})
export class App {
  protected readonly film = signal('Loading…');

  constructor() {
    this.load();
  }

  private async load() {
    const api = inject(Api);
    this.film.set(await api.load());
    inject(Log).write(this.film());
  }
}
```

## Solution

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Api {
  load = async () => 'Totoro';
}

@Service()
export class Log {
  write = (text: string) => console.log('log:', text);
}

@Component({
  selector: 'app-root',
  template: `<p>{{ film() }}</p>`,
})
export class App {
  protected readonly film = signal('Loading…');

  constructor() {
    this.load();
  }

  private async load() {
    const api = inject(Api);
    const log = inject(Log);
    this.film.set(await api.load());
    log.write(this.film());
  }
}
```

## Checks

- The film is shown and logged | wait for "Totoro" | log "log: Totoro" | no errors

## Hint

After the `await`, the constructor has long finished. Everything you need must be injected **before** it.

## Why

The injection context exists only while the constructor runs. `load()` is still inside it until its first `await`; what comes after runs later, alone. Fields like `private log = inject(Log)` avoid the question completely.
