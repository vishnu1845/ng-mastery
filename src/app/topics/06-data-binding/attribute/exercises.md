# Fix: "Can't bind to 'colspan'"

The compiler stops with NG8002. The table should show one cell over two columns.

## Code

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <table>
      <tr>
        <td>Rice</td>
        <td>40</td>
      </tr>
      <tr>
        <td [colspan]="columns()">Total: 40</td>
      </tr>
    </table>
  `,
})
export class App {
  columns = signal(2);
}
```

## Solution

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <table>
      <tr>
        <td>Rice</td>
        <td>40</td>
      </tr>
      <tr>
        <td [attr.colspan]="columns()">Total: 40</td>
      </tr>
    </table>
  `,
})
export class App {
  columns = signal(2);
}
```

## Checks

- The total goes over two columns | 1 of "td[colspan='2']" | see "Total: 40"

## Hint

`[x]` sets a DOM **property**, and there is no property called `colspan`. To set the HTML **attribute**, put something in front of the name.

## Why

`[name]` writes a property of the element object. Some things exist only as an attribute, or under another name (`colSpan`). `[attr.name]` writes the attribute itself; you need it for `colspan` and `data-…`.
