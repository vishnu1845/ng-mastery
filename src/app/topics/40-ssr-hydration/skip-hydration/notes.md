## Definition

Hydration needs the browser's [[dom|DOM]] to match what the server rendered. When a [[component|component]] can't guarantee that, usually because it **edits the DOM by hand** (an old jQuery plugin, a chart [[library|library]], `element.prepend(…)`), you can opt it out with the **`ngSkipHydration`** attribute on its host. Angular then **clears that component's server DOM and renders it from scratch** in the browser, while the rest of the page is still hydrated. It works only on **component hosts**: as an attribute in the parent's [[template|template]], or as `host: { ngSkipHydration: 'true' }` in the component itself.

## Example

<!-- prettier-ignore -->
```html
<!-- the parent's template: this widget's server DOM is thrown away and rebuilt -->
<h3 class="name">Mikasa</h3>
<app-clock-widget ngSkipHydration />
```

## Key points

- **Measured in the demo** (a sandbox app hydrates a card whose widget added a `<span>` to its own DOM):

  | Case                                              | Result                                                                                                       |
  | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
  | `<app-clock-widget />` as it is                   | development: throws **NG0500**: expected `<p>` but found `<span>` · production: no check, the `<span>` stays |
  | `<app-clock-widget ngSkipHydration />`            | no error · `<h3>` reused: **true** · widget host reused: true · widget `<p>` reused: **false**               |
  | `host: { ngSkipHydration: 'true' }` in the widget | the same: no error, only the widget's insides rebuilt                                                        |
  | `<div ngSkipHydration>`, not a component host     | development: throws **NG0504** · production: no error, the attribute is ignored                              |
  | `<table><tr>…</tr></table>` with no `<tbody>`     | the browser's parser adds `<tbody>` · development: **NG0500**: expected `<tr>` but found `<tbody>`           |
  | `ngDevMode.componentsSkippedHydration`            | development: +1 for the skipped widget                                                                       |

- **A last resort, not a fix:** a skipped component is rendered twice (server and browser), may flicker, and its whole subtree loses [[hydration|hydration]]. Prefer moving the DOM work into `afterNextRender()` or using [[renderer2|`Renderer2`]], so server and browser agree.
- **Invalid HTML is a mismatch too:** the server writes the DOM it built, but the browser's HTML parser "fixes" invalid nesting while reading it. A `<table>` with no `<tbody>` gets one in the browser. The compiler already refuses some invalid nesting (a `<div>` inside a `<p>`), but not this one. Write `<tbody>` yourself.
- **Browser extensions and third-party scripts** that inject DOM can cause the same NG0500; the error message mentions this.
- **These checks are development-only:** NG0500 and NG0504 never fire in production. There, Angular trusts the server DOM, so a mismatch can leave a broken page without any error. Find mismatches in development.
- **The whole app:** you can't put `ngSkipHydration` on the root component. To turn hydration off, remove `provideClientHydration()`.

## Say it like this

"Hydration needs the browser DOM to match the server's. A component that edits its own DOM by hand breaks that, so I can put ngSkipHydration on its host, or in its host metadata. Angular then clears and re-renders just that component and still hydrates the rest. It's a last resort; afterNextRender or Renderer2 is the real fix. In my demo the widget threw NG0500 in development, with ngSkipHydration the heading was reused and only the widget was rebuilt, and a table without tbody failed because the browser added one."
