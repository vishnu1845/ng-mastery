# Predict: A comment with a surprise

A user wrote HTML into the comment box. What happens on the page?

## Code

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <p class="text">{{ comment }}</p>
    <p class="html" [innerHTML]="comment"></p>
  `,
})
export class App {
  comment = 'Hi <b>all</b> <img src="x" onerror="console.log(\'hacked\')">';
}
```

## Answers

- [ ] The script runs: `hacked` in the console
- [x] The first line shows the tags as text; the second one shows a bold word, and the script is gone
- [ ] Both lines show the tags as text

## Checks

- wait 200 | see "Hi <b>all</b>" | ".html b" says "all" | 0 of "[onerror]" | log has "sanitizing HTML stripped"

## Why

`{{ }}` never makes HTML out of a text. `[innerHTML]` does, but Angular cleans it first: `<b>` stays, `onerror` and `<script>` go, and the console says so in development. The danger starts when you turn that off with `bypassSecurityTrustHtml()`.
