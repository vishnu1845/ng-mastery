## Definition

The CDK's **drag and drop** package makes elements draggable with **`cdkDrag`** and lists sortable with **`cdkDropList`**. While you drag, the CDK moves a **preview** under the pointer, leaves a **placeholder** where the item would land and slides the other items out of the way, but it never changes your data. When you drop, it emits **`cdkDropListDropped`** with the old and new index, and you update the array yourself, usually with **`moveItemInArray()`** or, between lists, **`transferArrayItem()`**. Connect lists with **`cdkDropListGroup`** or `cdkDropListConnectedTo`.

## Example

<!-- prettier-ignore -->
```html
<div class="board" cdkDropListGroup>
  @for (lane of lanes; track lane.id) {
    <ul cdkDropList [cdkDropListData]="orders[lane.id]" (cdkDropListDropped)="drop($event)">
      @for (order of orders[lane.id]; track order) {
        <li cdkDrag>{{ order }}</li>
      }
    </ul>
  }
</div>
```

```ts
drop(event: CdkDragDrop<string[]>): void {
  if (event.previousContainer === event.container) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
  } else {
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex,
    );
  }
}
```

## Key points

- **Measured in the demo:** the helper functions on plain arrays, and a three-name list dragged with mouse events.

  | Measured                                                       | Result                                                                                                          |
  | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
  | `moveItemInArray(names, 0, 2)` on Naruto, Sasuke, Sakura       | Sasuke, Sakura, Naruto · returns `undefined` · the same array (changed in place)                                |
  | `moveItemInArray(names, 0, 99)`, then `(names, -5, 1)`         | Sasuke, Sakura, Naruto · then Sakura, Sasuke, Naruto (indexes are clamped, no error)                            |
  | `transferArrayItem()` and `copyArrayItem()`                    | move: `[Shoyu]` `[Shio, Miso]` · copy: `[Miso, Shoyu]` `[Shio, Miso]`                                           |
  | A real drag: down 2px, then 40px, then drop                    | 2px: not dragging yet · 40px: dragging, preview `:popover-open`, placeholder in the list · dropped: from 0 to 1 |
  | The same drag, started with `buttons: 0`                       | not dragging, nothing dropped (looks like a screen reader's fake click)                                         |
  | The keyboard: focus on a `cdkDrag` item, then ArrowDown, Space | `tabIndex` -1, not focusable · nothing moves (no keyboard support)                                              |
  | Classes on the list and the item before a drag                 | `cdk-drop-list` · `cdk-drag`                                                                                    |

- **The CDK never touches your data:** it only animates the [[dom|DOM]] and reports indexes. If `drop()` does nothing, the item jumps back. With [[signal|signals]], copy the array (`[...list]`) before `moveItemInArray()`, because it changes the array in place and returns nothing.
- **A drag starts after 5px** of movement (`dragStartThreshold`), so a click on a draggable card still works as a click. Use `cdkDragStartDelay` for touch screens, where a drag would fight with scrolling.
- **Limit where items go:** `cdkDropListEnterPredicate` (the board above refuses Queued → Served), `cdkDragLockAxis="y"`, `cdkDragBoundary=".board"`, and `cdkDragDisabled` or `cdkDropListDisabled`.
- **Drag handles:** put `cdkDragHandle` on a grip icon so only it starts the drag, and the rest of the card stays clickable and selectable.
- **Styling hooks:** `.cdk-drag-preview` (the copy under the pointer), `.cdk-drag-placeholder` (the gap), `.cdk-drag-animating` and `.cdk-drop-list-dragging`. Use a `*cdkDragPlaceholder` or `*cdkDragPreview` [[template|template]] for custom ones. The preview is a popover in the [[top-layer|top layer]], so nothing clips it.
- **No keyboard support ([[accessibility|accessibility]]):** the CDK listens only to mouse and touch, and items are not focusable. Always give a second way to do the same thing, like the "→" buttons on the board, or up/down buttons, and announce the result (an `aria-live` line or the `LiveAnnouncer`).
- **Interview angle:** "how do you test it?" Unit-test `drop()` by calling it with a fake `CdkDragDrop` event; test the real gesture in an [[end-to-end-test|end-to-end test]] with real mouse moves (several small steps, not one jump).

## Say it like this

"CDK drag and drop has two directives: cdkDrag on the item and cdkDropList on the list. While you drag, the CDK moves a preview and slides the other items, but it never changes your data. On drop it gives you the old and new index, and you update the array with moveItemInArray or transferArrayItem. The big gap is the keyboard: items aren't even focusable, so I always add buttons that do the same move. In the demo, moving 2 pixels did not start a drag, but 40 did."
