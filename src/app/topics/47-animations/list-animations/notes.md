## Definition

In a list, put [[animate-enter|`animate.enter`]] and [[animate-leave|`animate.leave`]] on the element inside **`@for`**. Angular uses the **[[track|`track`]]** expression to decide which rows are new, which are gone and which only moved: new rows play the enter animation, removed rows play the leave animation and stay in the [[dom|DOM]] until it ends, and rows with the same key keep their element. So **`track` decides which row animates**: track by a real id, never by `$index`, or the wrong row slides out.

## Example

<!-- prettier-ignore -->
```html
<ul>
  @for (order of orders(); track order.id) {
    <li animate.enter="order-in" animate.leave="order-out" [style.--i]="order.wave ?? 0">
      #{{ order.id }} {{ order.name }}
    </li>
  } @empty {
    <li>No orders</li>
  }
</ul>
```

```css
.order-in {
  animation: order-in 300ms ease-out backwards;
  animation-delay: calc(var(--i, 0) * 60ms); /* order.wave: its place among the new rows */
}
.order-out {
  animation: order-out 300ms ease-in forwards;
}
```

## Key points

- **Measured in the demo** (Naruto, Goku, Mikasa, Sasuke; leaving rows in brackets):

  | Measured                                         | Result                                                                                          |
  | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
  | `track order.id`, remove Goku                    | during: `Naruto, (Goku), Mikasa, Sasuke`; Naruto kept its `<li>`                                |
  | `track $index`, remove Goku                      | during: `Naruto, Mikasa, Sasuke, (Sasuke)`: the **last** row leaves, showing Sasuke             |
  | `track order.id`, reverse the list               | the same 4 `<li>` elements, moved; one re-inserted row (Naruto) plays its enter animation again |
  | `track order.id`, the same orders as new objects | nothing animates                                                                                |
  | `track $index`, a new list of 2 other people     | `Zoro, Alice, (Mikasa), (Sasuke)`: the first two rows just change text, nothing enters          |
  | Add 3 orders, delay `$index × 60ms`              | delays `0.24s, 0.3s, 0.36s` (they count from the list's start), all done after about 660 ms     |
  | Remove every order                               | `@empty` shows at once, next to the 4 rows still leaving                                        |

- **`track` by id** is what makes list animations right: removing one item animates exactly that item.
- **A stagger with `$index`** counts from the top of the list, so rows added at the end wait. For "added together, one after another", give new rows their own number, their place among the new rows, as the queue in the demo does (`[style.--i]="order.wave"`).
- **Leaving rows still take space** until they are removed, so the list jumps at the end. Animate the height too, or use `position: absolute` in the leave class, if that matters.
- **Moving a row is not an enter or a leave**, but a row Angular has to re-insert can replay its enter animation.
- `@empty` does not wait for leave animations: it shows while the last rows fade out.

## Say it like this

"In a list I put animate.enter and animate.leave on the element inside @for, and the track expression decides which row animates. With track by id, removing Goku faded out exactly Goku's row while the others kept their elements. With track by $index, the last row faded out, still showing Sasuke, which is the wrong row. In the demo, reordering kept every element, a stagger based on $index made appended rows wait, and the @empty block appeared at once, while the old rows were still leaving."
