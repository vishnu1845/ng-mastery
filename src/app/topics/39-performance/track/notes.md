## Definition

`@for` needs a **[[track|`track`]]** expression: a key for each item, so Angular can match the items of a new array with the rows already on the screen. With a stable id (`track task.id`), a refetch **keeps every row** and only updates its inputs. Tracking the object itself (`track task`) matches nothing after a refetch, because every object is new: Angular **destroys and creates every row**. With a big list that is the most expensive thing a [[template|template]] can do, and development builds warn about it with NG0956.

## Example

<!-- prettier-ignore -->
```html
@for (task of tasks(); track task.id) {
  <app-task-row [task]="task" />
}
```

## Key points

- **Measured in the demo** (1,000 `<app-task-row>` [[component|components]]):

  | Change                                  | `track task.id`                        | `track task`                      | `track $index`                         |
  | --------------------------------------- | -------------------------------------- | --------------------------------- | -------------------------------------- |
  | Refetch: the same tasks, as new objects | 0 destroyed · 0 created · 1000 updated | **1000 destroyed · 1000 created** | 0 destroyed · 0 created · 1000 updated |
  | Load the next page of 50                | 50 created                             |                                   |                                        |
  | Remove the first row                    | **1 destroyed · 0 updated**            |                                   | 1 destroyed · **999 updated**          |

- **Timing:** the refetch with `track task` was slower than with `track task.id` (measured), because it rebuilds 1,000 components, their [[dom|DOM]] and their state.
- **Development builds warn**, production builds stay silent (measured): NG0956 _"The configured tracking expression (track by identity) caused re-creation of the entire collection of size 1000"_.
- **"Updated" is cheap:** a kept row only gets a new `task` input, and Angular changes only the text that differs. "Created" means a new component, new DOM nodes and lost state (focus, typed text, scroll, animations).
- **`track $index`** looks fine on a refetch, but removing the first row gave 999 rows a different task: every row's state slides to the wrong item. Use it only for lists that never reorder.
- **In older code**, `*ngFor` tracked by identity by default and needed a `trackBy` function to do what `track task.id` does. `@for` makes you choose.
- **Very long lists:** a good `track` makes updates cheap, but 10,000 rows are still 10,000 components. Render only what is visible with [[virtual-scroll|virtual scrolling]].

## Say it like this

"In a big list the track key decides how much work an update costs. With track by id Angular keeps every row and only updates its inputs. Tracking the object itself rebuilds everything after a refetch, because the objects are new. In my demo with a thousand rows, a refetch with track task.id created zero rows, and with track task it destroyed and created all thousand, was slower, and printed NG0956 in development. Removing one row with track index updated 999 rows."
