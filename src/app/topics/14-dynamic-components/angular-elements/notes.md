## Definition

**Angular Elements** (`@angular/elements`) turns an Angular [[component|component]] into a **custom element**: a native HTML tag that works in any page, whether plain HTML, React, Vue or a CMS. **`createCustomElement()`** builds the element class, and the browser's **`customElements.define()`** registers the tag.

## Example

```ts
import { createCustomElement } from '@angular/elements';

const element = createCustomElement(LikeBadge, { injector });
customElements.define('mastery-like-badge', element);
```

```html
<!-- any page, no Angular code needed -->
<mastery-like-badge name="Nezuko" start-likes="3"></mastery-like-badge>

<script>
  document
    .querySelector('mastery-like-badge')
    .addEventListener('liked', (event) => console.log(event.detail));
</script>
```

## Key points

- **Measured in the demo**, using plain [[dom|DOM]] calls only:
  - `document.createElement()` created the badge, and Angular rendered it.
  - **Inputs become attributes in kebab-case:** `startLikes` is set with `start-likes="3"`. Attributes are strings, so `numberAttribute` turns it into a number.
  - `setAttribute('name', 'Tanjiro')` updated the name on screen.
  - **Inputs are also properties:** `.startLikes = 100` worked, and the next like showed 101.
  - **Outputs become DOM events:** `liked` arrived as a `CustomEvent` with the value in `event.detail`.
  - `remove()` took the element off the page. Angular Elements then destroys the component, 10 ms after the element is disconnected (so moving an element in the DOM does not destroy it).
- **Register once, in the browser.** `customElements.define()` throws if the tag is already defined, so check `customElements.get()` first. The server has no `customElements`, so the demo registers in `afterNextRender()`.
- **Use cases:** a widget for a non-Angular page, micro frontends, or moving an old app to Angular one piece at a time.
- **Cost:** the element brings Angular's runtime with it. For one small widget on a plain page, that is a lot of JavaScript.
- Inside an Angular [[template|template]], an unknown tag needs `schemas: [CUSTOM_ELEMENTS_SCHEMA]`. The demo avoids that by creating the elements with `document.createElement()`.

## Say it like this

"Angular Elements turns an Angular component into a custom element, a real HTML tag that any page can use, even without Angular. I build it with createCustomElement and register it with customElements.define. Inputs become attributes in kebab-case, and also properties, and outputs become DOM CustomEvents with the value in event.detail. When the element is removed from the page, Angular destroys the component. It's useful for widgets on non-Angular pages, micro frontends or gradual migrations, but each element carries the Angular runtime, so it's heavy for tiny widgets."
