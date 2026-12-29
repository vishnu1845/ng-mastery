# Write: Show the like at once

"Like" should change the number on the page right away, without loading the post again.

## Code

```ts
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Post {
  title: string;
  likes: number;
}

@Component({
  selector: 'app-root',
  template: `
    @if (post.hasValue()) {
      <p>{{ post.value().title }}: {{ post.value().likes }} likes</p>
      <button (click)="like()">Like</button>
    }
  `,
})
export class App {
  protected readonly post = httpResource<Post>(() => '/api/posts/1');

  like() {}
}
```

## Solution

```ts
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Post {
  title: string;
  likes: number;
}

@Component({
  selector: 'app-root',
  template: `
    @if (post.hasValue()) {
      <p>{{ post.value().title }}: {{ post.value().likes }} likes</p>
      <button (click)="like()">Like</button>
    }
  `,
})
export class App {
  protected readonly post = httpResource<Post>(() => '/api/posts/1');

  like() {
    this.post.update((post) => post && { ...post, likes: post.likes + 1 });
  }
}
```

## API

```http
GET /api/posts/1 { "title": "Gear 5", "likes": 41 }
```

## Checks

- One like more, at once | wait for "41 likes" | click "Like" | see "42 likes"
- Nothing is loaded again | wait for "41 likes" | click "Like" | wait 300 | sent "GET /api/posts/1"

## Hint

A resource can be written to, like a signal: `set()` and `update()`. The value can be `undefined`, so check it first.

## Why

After `update()` the status is `local`: the value is yours, not the server's. The next reload replaces it. Together with a POST, this is an optimistic update.
