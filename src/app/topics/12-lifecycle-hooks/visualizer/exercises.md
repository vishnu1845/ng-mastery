# Predict: Who is ready first?

In which order does the console show the hooks?

## Code

```ts
import { AfterViewInit, Component, OnInit } from '@angular/core';

@Component({ selector: 'app-child', template: `` })
export class Child implements OnInit, AfterViewInit {
  ngOnInit() {
    console.log('child init');
  }
  ngAfterViewInit() {
    console.log('child view');
  }
}

@Component({ selector: 'app-root', imports: [Child], template: `<app-child />` })
export class App implements OnInit, AfterViewInit {
  ngOnInit() {
    console.log('parent init');
  }
  ngAfterViewInit() {
    console.log('parent view');
  }
}
```

## Answers

- [ ] parent init, parent view, child init, child view
- [ ] child init, child view, parent init, parent view
- [x] parent init, child init, child view, parent view

## Checks

- log "parent init, child init, child view, parent view"

## Why

`ngOnInit` runs from the outside in: the parent first, then its children. `ngAfterViewInit` runs from the inside out: a view is ready only when everything in it is ready.
