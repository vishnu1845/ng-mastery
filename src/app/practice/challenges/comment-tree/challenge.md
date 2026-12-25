## Task

Show the comments with their replies, as deep as they go. Each level is a nested `<ul>`.

- Every comment with replies gets a button: **Hide replies** or **Show replies**
- Under the title, show the number of **all** comments: `6 comments`

## Starter

```ts
import { Component } from '@angular/core';

interface Comment {
  id: number;
  author: string;
  text: string;
  replies: Comment[];
}

const COMMENTS: Comment[] = [
  {
    id: 1,
    author: 'Shikamaru',
    text: 'What a drag.',
    replies: [
      {
        id: 2,
        author: 'Temari',
        text: 'Get up, lazy.',
        replies: [{ id: 3, author: 'Choji', text: 'Snack first?', replies: [] }],
      },
      { id: 4, author: 'Ino', text: 'Every single day.', replies: [] },
    ],
  },
  {
    id: 5,
    author: 'Rock Lee',
    text: '500 push-ups!',
    replies: [{ id: 6, author: 'Tenten', text: 'Please rest.', replies: [] }],
  },
];

@Component({
  selector: 'app-root',
  template: `
    <h1>Comments</h1>
    <p>? comments</p>
  `,
})
export class App {
  readonly comments = COMMENTS;
}
```

## Solution

```ts
import { Component, input, signal } from '@angular/core';

interface Comment {
  id: number;
  author: string;
  text: string;
  replies: Comment[];
}

const COMMENTS: Comment[] = [
  {
    id: 1,
    author: 'Shikamaru',
    text: 'What a drag.',
    replies: [
      {
        id: 2,
        author: 'Temari',
        text: 'Get up, lazy.',
        replies: [{ id: 3, author: 'Choji', text: 'Snack first?', replies: [] }],
      },
      { id: 4, author: 'Ino', text: 'Every single day.', replies: [] },
    ],
  },
  {
    id: 5,
    author: 'Rock Lee',
    text: '500 push-ups!',
    replies: [{ id: 6, author: 'Tenten', text: 'Please rest.', replies: [] }],
  },
];

@Component({
  selector: 'app-comment',
  template: `
    <strong>{{ comment().author }}</strong> {{ comment().text }}
    @if (comment().replies.length) {
      <button (click)="open.set(!open())">{{ open() ? 'Hide' : 'Show' }} replies</button>
      @if (open()) {
        <ul>
          @for (reply of comment().replies; track reply.id) {
            <li><app-comment [comment]="reply" /></li>
          }
        </ul>
      }
    }
  `,
})
export class CommentItem {
  readonly comment = input.required<Comment>();
  readonly open = signal(true);
}

/** These comments and everything below them. */
function countAll(comments: Comment[]): number {
  return comments.reduce((sum, comment) => sum + 1 + countAll(comment.replies), 0);
}

@Component({
  selector: 'app-root',
  imports: [CommentItem],
  template: `
    <h1>Comments</h1>
    <p>{{ total }} comments</p>
    <ul>
      @for (comment of comments; track comment.id) {
        <li><app-comment [comment]="comment" /></li>
      }
    </ul>
  `,
})
export class App {
  readonly comments = COMMENTS;
  readonly total = countAll(COMMENTS);
}
```

## Hints

1. Make a component for **one** comment. In its template it can use its own selector for the replies, without importing itself.
2. The recursion ends by itself: a comment without replies renders no more comments.
3. Counting is recursive too: 1 for the comment, plus the count of its replies.

## Why it works

Data that contains itself (comments, folders, menus) needs a component that contains itself. Each comment keeps its own `open` signal, so hiding one thread leaves the others alone. Without recursion you would have to know the depth in advance.
