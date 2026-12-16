## Definition

A component's **selector** tells Angular **where to create it**: wherever a [[template|template]] has a matching **element**, **attribute** or **class**.

## Selector types

| Type                     | Selector      | Used as                        |
| ------------------------ | ------------- | ------------------------------ |
| Element ✅ (most common) | `'app-user'`  | `<app-user />`                 |
| Attribute                | `'[appUser]'` | `<div appUser></div>`          |
| Class                    | `'.app-user'` | `<div class="app-user"></div>` |

## Example

```ts
// ATTRIBUTE SELECTOR: keeps the native <button> (keyboard, form submit, a11y)
@Component({
  selector: 'button[appPrimary]',
  template: `<ng-content />`,
})
export class PrimaryButton {}
```

```html
<button appPrimary type="submit">Save</button>
```

## Key points

- Always **prefix** selectors (`app-`, `shop-`) to avoid clashes with real HTML tags.
- Self-closing tags like `<app-user />` work for components.
- In the demo, press **Enter** in the input: the attribute-selector button still submits the form, because it's a real `<button>`.

## Say it like this

**Q: What kinds of selectors can a component have?**

"A selector can be an element, an attribute or a class. Usually I use an element selector with a prefix, like app-user. An attribute selector, like button[appPrimary], is great for enhancing a native element, because it keeps all the built-in behaviour like keyboard support and form submit. Angular Material builds its buttons this way."
