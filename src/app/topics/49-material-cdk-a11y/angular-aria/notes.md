## Definition

**Angular Aria** (`@angular/aria`, added in v21) is a set of **headless** [[directive|directives]] for the widgets that are hard to make accessible: listbox, tabs, accordion, menu, toolbar, combobox, tree and grid. A directive like `ngListbox` adds the right **[[aria|ARIA]]** roles and states, moves focus with the arrow keys (**roving tabindex** or `aria-activedescendant`), handles selection and typeahead, and follows the WAI-ARIA patterns, but ships **no styles at all**. You write the HTML and the CSS; Aria supplies the behaviour that [[screen-reader|screen reader]] and keyboard users need. It sits between the CDK (lower level) and Material (fully styled).

## Example

<!-- prettier-ignore -->
```html
<ul ngListbox [(value)]="broth" aria-label="Broth">
  @for (item of broths; track item.id) {
    <li ngOption [value]="item.id" [label]="item.name" [disabled]="item.soldOut">
      {{ item.name }}
    </li>
  }
</ul>

<div ngTabs>
  <ul ngTabList [(selectedTab)]="tab">
    <li ngTab value="menu">Menu</li>
    <li ngTab value="hours">Hours</li>
  </ul>
  <div ngTabPanel value="menu"><ng-template ngTabContent>…</ng-template></div>
  <div ngTabPanel value="hours"><ng-template ngTabContent>…</ng-template></div>
</div>
```

```css
/* Style the states Aria sets: there are no classes */
[role='option'][aria-selected='true'] {
  background: var(--accent-soft);
}
[role='option'][data-active='true'] {
  outline: 2px solid var(--focus);
}
[role='tabpanel'][inert] {
  display: none;
}
```

## Key points

- **Measured in the demo:** a listbox of four broths (Shio is sold out) and three tabs, driven with keydown events.

  | Measured                                                     | Result                                                                                                                                                         |
  | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `<ul ngListbox>` with four `<li ngOption>`                   | `role="listbox"`, `aria-orientation="vertical"`, `aria-multiselectable="false"`, tabindex -1 · `role="option"`, tabindex `0 -1 -1 -1`, `aria-disabled` on Shio |
  | ArrowDown three times (selection follows focus, the default) | Miso `[miso]` → Shio (focused but disabled, value stays `[miso]`) → Tonkotsu `[tonkotsu]`                                                                      |
  | Home, then ArrowUp, then ArrowDown                           | Shoyu `[shoyu]` · Tonkotsu `[tonkotsu]` (wraps to the end) · Shoyu `[shoyu]` (wraps back)                                                                      |
  | `selectionMode="explicit"`: ArrowDown, then Space            | focus on Miso, value `[]` · value `[miso]`                                                                                                                     |
  | Typing "t", then "m" right after it                          | Tonkotsu · still Tonkotsu ("tm" matches nothing)                                                                                                               |
  | `focusMode` roving vs `activedescendant`                     | roving: options tabindex `-1 0 -1 -1`, no `aria-activedescendant` · activedescendant: listbox tabindex `0`, `aria-activedescendant` → Miso                     |
  | `multi` + explicit: Space, ArrowDown, Space, Ctrl+A          | `[shoyu, miso]` · Ctrl+A: `[shoyu, miso, tonkotsu]` (not the disabled Shio)                                                                                    |
  | The styles an option gets from Aria                          | no classes, `display: list-item`, `cursor: auto`, transparent · hooks: `data-active`, `aria-selected`, `aria-disabled`                                         |
  | Tabs: the links between tab and panel                        | `aria-selected` true false false · every `aria-controls` ⇄ `aria-labelledby` pair linked                                                                       |
  | Tabs: ArrowRight on the tab list, twice                      | menu: panels shown/content, inert/empty, inert/empty · hours: inert/empty, shown/content, inert/empty                                                          |

- **Headless means behaviour only:** no CSS, no classes, not even `display: none` for hidden tab panels (they get `inert`). You style the ARIA states (`[aria-selected='true']`, `[data-active='true']`), which also keeps the visual state and what screen readers hear in sync.
- **Roving tabindex vs `aria-activedescendant`:** with roving (the default), the focused option has `tabindex="0"` and the others `-1`, and real focus moves. With `activedescendant`, focus stays on the listbox and `aria-activedescendant` points to the active option. Both mean one Tab stop for the whole widget (at first the first option, even with nothing selected); arrow keys move inside it.
- **Selection follows focus** by default (`selectionMode: 'follow'`), like a native select. Use `'explicit'` when choosing should be a separate step (Space or Enter), for example with `multi`.
- **Disabled options stay focusable** (`softDisabled: true`), so screen reader users can still find them and hear "unavailable"; they just can't be selected.
- **Typeahead:** typing jumps to the first option whose `label` starts with the typed text; letters typed within 500ms form one search ("tm" matched nothing).
- **Tab content is lazy:** `ng-template ngTabContent` renders a panel only when its tab is selected (`preserveContent` keeps it after that).
- **When to use what:** Material when its look is fine; Aria when you have your own design system but need correct keyboard and screen reader behaviour; the CDK for lower-level parts like overlays and [[drag-and-drop|drag and drop]]. Don't rebuild a listbox from `div`s and `keydown` handlers.
- **Interview angle:** "headless [[component|components]]" (Aria, Radix, Headless UI) split behaviour from styling so a design system can reuse tested [[accessibility|accessibility]].

## Say it like this

"Angular Aria is a set of headless directives for tricky widgets like listbox, tabs, menu, combobox and tree. Headless means it adds the ARIA roles and states, keyboard navigation, selection and typeahead, but no styles, so I write my own HTML and CSS and style the aria-selected and data-active attributes. It sits between the CDK and Material. In the demo, the arrow keys moved through the broths, the selection followed focus, the sold-out option could be focused but never selected, and typing T jumped to Tonkotsu."
