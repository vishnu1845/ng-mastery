# Predict: Content or view?

`Panel` gets a paragraph from outside and has one of its own. Which log comes first?

## Code

```ts
import { AfterContentInit, AfterViewInit, Component } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `
    <ng-content />
    <p>My own footer</p>
  `,
})
export class Panel implements AfterContentInit, AfterViewInit {
  ngAfterViewInit() {
    console.log('view');
  }
  ngAfterContentInit() {
    console.log('content');
  }
}

@Component({
  selector: 'app-root',
  imports: [Panel],
  template: `
    <app-panel>
      <p>From the parent</p>
    </app-panel>
  `,
})
export class App {}
```

## Answers

- [x] `content`, then `view`
- [ ] `view`, then `content`
- [ ] Both at the same time, so the order can change

## Checks

- log "content, view"

## Why

**Content** is what the parent puts between the tags, **view** is the component's own template. Angular finishes the content first. The order of the methods in the class changes nothing.
