## Definition

**[[virtual-scroll|Virtual scrolling]]** renders only the rows you can see, plus a small buffer, instead of the whole list. The Angular CDK (`@angular/cdk/scrolling`) has it: a **`<cdk-virtual-scroll-viewport itemSize="32">`** with a fixed height, and **`*cdkVirtualFor`** instead of `@for`. As you scroll, the CDK swaps which items the rows show, and a spacer element keeps the scrollbar the size of the full list. So 10,000 items cost about as much as 20.

## Example

```ts
@Component({
  imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf],
  template: `
    <cdk-virtual-scroll-viewport itemSize="32" style="height: 320px">
      <div *cdkVirtualFor="let task of tasks; trackBy: byId" style="height: 32px">
        {{ task.title }}
      </div>
    </cdk-virtual-scroll-viewport>
  `,
})
export class TaskList {
  readonly tasks = makeTasks(10_000);
  readonly byId = (_: number, task: Task) => task.id;
}
```

## Key points

- **Measured in the demo** (10,000 tasks, a 320px viewport, `itemSize="32"`):

  | What                                         | Result                                                      |
  | -------------------------------------------- | ----------------------------------------------------------- |
  | The viewport after the first render          | **17 rows in the DOM** · rendered range 0 to 17             |
  | `viewport.scrollToIndex(5000)`               | **21 rows** · range 4996 to 5017 · first row #4997          |
  | `@for` over the same 10,000 tasks            | **10,000 rows in the DOM**                                  |
  | `viewport.scrollToIndex(9999)`: the very end | **14 rows** · last row #10000                               |
  | Defaults of `itemSize`                       | `minBufferPx` 100 · `maxBufferPx` 200                       |
  | `.cdk-virtual-scroll-spacer` height          | **320000px**: `itemSize` × 10,000, computed, never measured |

- **`itemSize` must match the real row height** (in pixels). The CDK computes positions from it and never measures the rows, so a wrong value makes rows overlap or leave gaps.
- **The viewport needs a height** (CSS `height`, or a flex layout that gives it one). Without it, there is nothing to fill.
- **The buffer:** when less than `minBufferPx` of rows is left above or below the view, the CDK renders more, up to `maxBufferPx`. Bigger buffers mean fewer blank flashes on fast scrolls, but more rows.
- **`*cdkVirtualFor` reuses views:** rows that scroll out are kept in a cache (20 by default) and given new items. Give it a `trackBy`, like [[track|`track`]] in `@for`.
- **Limits:** Ctrl+F in the browser finds only rendered rows, and rows of different heights need the experimental `autosize` strategy from `@angular/cdk-experimental`.
- **Alternatives:** pagination, "Load more" buttons, or infinite scroll. Virtual scrolling fits when users really scroll through thousands of items: logs, tables, chats.

## Say it like this

"Virtual scrolling renders only the rows in view plus a small buffer. With the CDK I use a cdk-virtual-scroll-viewport with an itemSize and a fixed height, and cdkVirtualFor instead of for. The CDK computes positions from itemSize, so it must match the real row height. In my demo ten thousand tasks gave only seventeen rows in the DOM, and after scrolling to item five thousand still about twenty, while a plain for loop created all ten thousand rows, which is slow to render and heavy on memory."
