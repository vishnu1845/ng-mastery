# Write: Swap the service for a fake

`App` asks for `Weather`, which would call a real server. Without changing `App`'s class, make it get `FakeWeather`.

## Code

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Weather {
  today() {
    return 'asking the server…';
  }
}

@Service()
export class FakeWeather {
  today() {
    return 'always sunny';
  }
}

@Component({
  selector: 'app-root',
  providers: [],
  template: `<p>Today: {{ weather.today() }}</p>`,
})
export class App {
  protected readonly weather = inject(Weather);
}
```

## Solution

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Weather {
  today() {
    return 'asking the server…';
  }
}

@Service()
export class FakeWeather {
  today() {
    return 'always sunny';
  }
}

@Component({
  selector: 'app-root',
  providers: [{ provide: Weather, useClass: FakeWeather }],
  template: `<p>Today: {{ weather.today() }}</p>`,
})
export class App {
  protected readonly weather = inject(Weather);
}
```

## Checks

- The page uses the fake | see "Today: always sunny"
- `App` still asks for `Weather` | code has "inject(Weather)"

## Hint

A provider can be an object: `{ provide: <what is asked for>, useClass: <what you give> }`.

## Why

`App` only knows the name `Weather`. Who answers to that name is decided in `providers`. That is the point of dependency injection, and how tests replace a real backend.
