## Definition

A **reusable [[component|component]]** knows nothing about the screen that uses it: no [[service|services]] from one feature, no hard-coded text or colors. Its [[public-api|public API]] is small and clear: **inputs** for data and options (with defaults and **transforms** such as `booleanAttribute`), **outputs** or a two-way **[[model|`model()`]]** for what happens, **[[content-projection|content projection]]** slots (`<ng-content select>`) for markup the parent supplies, a **[[template|template]] input** ([[template-ref|`TemplateRef`]] rendered with [[ng-template-outlet|`ngTemplateOutlet`]]) when the parent must decide how each item looks, and **CSS custom properties** for theming.

## Example

```ts
@Component({
  selector: 'app-ui-panel',
  host: { '[class]': "'tone-' + tone()" },
  template: `
    <header>
      <ng-content select="[panel-title]" />
      @if (collapsible()) {
        <button type="button" [attr.aria-expanded]="open()" (click)="open.set(!open())">
          {{ open() ? 'Hide' : 'Show' }}
        </button>
      }
    </header>
    @if (open()) {
      <ng-content />
    }
    <footer><ng-content select="[panel-actions]">No actions</ng-content></footer>
  `,
  styles: `
    :host {
      border-left: 4px solid var(--panel-accent, var(--accent));
    }
  `,
})
export class UiPanel {
  readonly tone = input<'info' | 'warn'>('info');
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly open = model(true);
}
```

<!-- prettier-ignore -->
```html
<app-ui-panel collapsible tone="warn" [(open)]="open">
  <strong panel-title>Kitchen queue</strong>
  <app-ui-list [items]="orders" [row]="numbered" />
</app-ui-panel>
<ng-template #numbered let-order let-i="index">{{ i + 1 }}. {{ order }}</ng-template>
```

## Key points

- **Measured in the demo:**

  | Measured                                                                              | Result                                                                                       |
  | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
  | `booleanAttribute`: `<x collapsible>`, `collapsible="false"`, no attribute            | true · false · false                                                                         |
  | `input.required<string>()`, created in code with no `setInput()`                      | dev: NG0950: Input "label" is required but no value is available yet. · production: `NG0950` |
  | Slots `[panel-title]`, default, `[panel-actions]` with fallback content               | Naruto: title, body and footer "Serve" · Goku (no actions given): footer "No actions"        |
  | `[(open)]="open"`, then a click on Hide inside the panel                              | the parent's `open()`: false · body hidden · the button says Show                            |
  | `UiList` without a row template, and with `[row]="numbered"`                          | Naruto, Sakura, Sasuke · 1. Naruto, 2. Sakura, 3. Sasuke                                     |
  | The accent border: default, `tone="warn"`, `style="--panel-accent: rgb(220, 38, 38)"` | the theme accent · `rgb(245, 158, 11)` · `rgb(220, 38, 38)`                                  |

- **`booleanAttribute`** lets the parent write `<app-ui-panel collapsible>`, like a native `disabled`. Without the transform, the bare attribute passes the empty string `''`. `numberAttribute` does the same for numbers.
- **Required inputs** catch a missing value early: in a template, the compiler stops the build with NG8008; a component created in code fails at the first read with NG0950.
- **Pick the right extension point:** a few fixed regions → `<ng-content select>` slots (with fallback content inside the `<ng-content>` tag); the parent decides how each item of a list looks → a `TemplateRef` input with a context (`$implicit`, `index`); just colors and sizes → CSS custom properties, which pass through [[view-encapsulation|view encapsulation]].
- **`model()`** gives [[two-way-binding|two-way binding]] (`[(open)]`): the component can change the value and the parent hears it. Use it for state the parent may also control, like open/closed or a selected value.
- **Keep the API small and stable.** Every input is a promise to the screens that use it. Prefer one `tone` input over five boolean color flags, and never let a reusable component inject a feature's service.
- `hostDirectives` add reusable behaviour (like a tooltip or a focus ring) to a component without the user writing extra attributes; see the [[directive|directives]] topic.

## Say it like this

"A reusable component gets everything from outside. Inputs with defaults and transforms like booleanAttribute carry data and options, outputs or a model report changes, ng-content slots take the parent's markup, a TemplateRef input lets the parent shape each row, and CSS variables handle theming. It never injects a feature's service or hard-codes its text. In the demo, the bare collapsible attribute became true, the empty actions slot showed its fallback text, and a CSS variable on the element changed the border color."
