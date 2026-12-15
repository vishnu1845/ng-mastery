## Definition

**Angular Material** is Google's [[component|component]] [[library|library]] for Angular (buttons, form fields, tables, dialogs…), built on the [[cdk|**Component Dev Kit (CDK)**]]. `ng add @angular/material` installs both and sets up a **Material 3 theme**: one `mat.theme()` Sass mixin that writes about 165 CSS custom properties (the **design tokens**, `--mat-sys-*`) for colors, fonts and density. Every Material component reads its colors and sizes from those tokens, so you change the look by changing the theme or overriding a few tokens, never by fighting the components' CSS.

## Example

```scss
// styles.scss: what ng add writes (azure is its default palette)
@use '@angular/material' as mat;

html {
  color-scheme: light dark;
  @include mat.theme(
    (
      color: (
        primary: mat.$azure-palette,
        tertiary: mat.$blue-palette,
      ),
      typography: Roboto,
      density: 0,
    )
  );
}

body {
  background: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
}

// a second palette for one part of the page, and a single token override
.danger-zone {
  @include mat.theme(
    (
      color: (
        primary: mat.$red-palette,
      ),
    )
  );
  @include mat.button-overrides(
    (
      filled-container-color: #e65100,
    )
  );
}
```

## Key points

- **Measured in the demo:** a ramen order card built only from Material components (card, form field, checkbox, two buttons), mounted with different themes.

  | Measured                                                    | Result                                                                                                    |
  | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
  | `VERSION.full` of Material and the CDK                      | `22.2.7` and `22.2.7` (always install the same version)                                                   |
  | `--mat-sys-primary` as `mat.theme()` wrote it               | `light-dark(#005cbb, #abc7ff)`                                                                            |
  | The filled button with `color-scheme: light`, then `dark`   | `rgb(0, 92, 187)` · `rgb(171, 199, 255)`                                                                  |
  | How many `--mat-sys-*` variables one theme defines          | 165, of which 49 colors are `light-dark()` pairs                                                          |
  | The filled button with the azure, rose and cyan palettes    | `rgb(0, 92, 187)` · `rgb(186, 0, 92)` · `rgb(0, 106, 106)`                                                |
  | Button and form field height at density 0, -1, -2, -3       | 40 / 56px · 36 / 52px · 32 / 48px · 28 / 44px                                                             |
  | The site's global input styles, without and with a reset    | field 68px (input `min-height` 36px from the site) · 56px (`min-height` 0)                                |
  | A filled button with no theme above it                      | background `rgba(0, 0, 0, 0)` (transparent), `--mat-sys-primary` empty                                    |
  | `mat.button-overrides((filled-container-color: #e65100))`   | Order `rgb(230, 81, 0)` · Cancel unchanged (transparent)                                                  |
  | The card text, from `font: var(--mat-sys-body-medium)`      | 14px, line height 20px, weight 400, `"Geist Variable"` (the theme's `plain-family`)                       |
  | `mat-checkbox` by default, then with `MATERIAL_ANIMATIONS`  | animations on (no reduced motion) · `{ animationsDisabled: true }` adds `_mat-animation-noopable`         |
  | `<mat-form-field>` around a plain `<input>` (no `matInput`) | dev: `mat-form-field must contain a MatFormFieldControl.` · production: a raw `TypeError` (`controlType`) |

- **What `ng add` does:** installs `@angular/material` and `@angular/cdk`, adds the theme above to `styles.scss`, and adds the Roboto and Material Symbols font links to `index.html`. It adds no animation [[provider|provider]]: Material doesn't need [[angular-animations-package|`@angular/animations`]] any more.
- **Light and dark for free:** colors are `light-dark()` pairs, so the theme follows the CSS `color-scheme` property. Put `color-scheme: light dark` on `html` to follow the user's system, or force one with `color-scheme: dark` on any element.
- **No theme, no color:** the components only read tokens. A filled button with no `mat.theme()` above it is transparent. Forgetting the theme (or a `panelClass` on a dialog that renders outside it) is the classic "my buttons are invisible" bug.
- **Scoped themes:** `mat.theme()` can go on any CSS rule, not only `html`. A second palette or a different density for one section is one more include there, and only the tokens that change are written again.
- **Overrides change tokens, not CSS rules:** each component has a mixin like `mat.button-overrides()` or `mat.form-field-overrides()`. That is the supported way to restyle; targeting internal `.mdc-*` classes breaks on updates.
- **Density** goes from 0 down to -5 (buttons stop at -3) and here each step took 4px off the button and the field. It is the fix for "Material is too big" in dense admin screens.
- **Global CSS leaks in:** your own `button { … }` or `input { … }` rules also hit Material's elements. Here the site's input `min-height` made every field 12px taller. Keep global element styles small, or undo them for Material parts.
- **Animations:** components check the `MATERIAL_ANIMATIONS` token and [[reduced-motion|`prefers-reduced-motion`]]. `{ animationsDisabled: true }` turns them all off (useful in tests); there is no `provideAnimations()` to add.
- **The missing control error is dev-only.** In production you get a confusing `TypeError` instead, so always check forms in a development build.
- **Bundle size:** components are separate entry points (`@angular/material/button`…), so you only pay for what you import. The theme CSS is not small: one `mat.theme()` is about 8 kB of CSS, which is why it belongs in global styles, once.

## Say it like this

"Angular Material is the component library, and the CDK underneath it has the behaviour without the looks. ng add installs both and adds a Material 3 theme to styles.scss. The theme is a Sass mixin that writes CSS variables, the design tokens, and every component reads its colors and sizes from them. So I restyle by changing the theme or overriding one token, not the components' CSS. In the demo, one theme wrote 165 variables, and a button with no theme above it was simply transparent."
