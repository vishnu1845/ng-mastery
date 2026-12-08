## Definition

**`ngModelGroup`** groups the controls inside an element into a nested **[[form-group|`FormGroup`]]**: `f.value` gets an object under the group's name, and the group has its own `valid`, [[touched|`touched`]] and `errors`. A [[ng-model|`ngModel`]] inside a **child [[component|component]]** can't reach the parent's form by itself; the child must pass the form on with **`viewProviders`**.

## Example

```ts
// a nested object in f.value: { name, address: { city, pin } }
<form #f="ngForm">
  <input name="name" ngModel required />
  <fieldset ngModelGroup="address" #address="ngModelGroup">
    <input name="city" ngModel required />
    <input name="pin" ngModel required pattern="[0-9]{6}" />
  </fieldset>
  @if (address.invalid && address.touched) { <p>Check the address.</p> }
</form>

// fields in a child component: hand the parent's form to this template
@Component({
  selector: 'app-address-fields',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: `<input name="city" ngModel required />`,
})
export class AddressFields {}
```

## Key points

- **Measured in the demo** (production build; console warnings in development in brackets):

  | Form                                         | `f.value`                                                  | `f.valid`                            | Console warnings |
  | -------------------------------------------- | ---------------------------------------------------------- | ------------------------------------ | ---------------- |
  | Checkout: name, city, PIN "4110"             | `{"name":"Naruto","address":{"city":"Pune","pin":"4110"}}` | false                                | 0                |
  | Parent form + child component with `ngModel` | `{"name":""}`: **the child's field is missing**            | **true** (its `required` is ignored) | 0 (1: NG01354)   |
  | The same, child with `viewProviders`         | `{"name":"","city":""}`                                    | false                                | 0                |

  The PIN's errors were `{"pattern":{"requiredPattern":"^[0-9]{6}$","actualValue":"4110"}}`, and the address group's `valid` was false too.

- **Why the child is cut off:** `ngModel` looks for its form with `@Host()`, which stops at the component's boundary. The child's input becomes a standalone control, so the parent form neither sees its value nor its errors, and it can submit invalid data. Development builds warn with NG01354; production stays silent.
- **`viewProviders`, not `providers`:** `viewProviders` are visible to the component's own [[template|template]], which is where `@Host()` still looks.
- **A child that works under any parent:** `useFactory: () => inject(ControlContainer, { skipSelf: true })` passes on whichever container is above it: the form or a `ngModelGroup`.
- **Groups for cross-field rules:** a [[validator|validator]] on the `ngModelGroup` sees all its fields (lesson "Custom & [[async-validator|async validator]] [[directive|directives]]").
- **`#address="ngModelGroup"`** exports the group: `address.valid`, `address.errors`, `address.control`.

## Say it like this

"ngModelGroup turns the controls inside an element into a nested FormGroup, so f.value gets an address object and the group has its own validity. In my checkout demo a PIN of 4110 made both the field and the address group invalid. The trap is fields in a child component: ngModel looks for its form with @Host, which stops at the component boundary. In my test the child's required field simply disappeared from f.value and the form said valid. Adding viewProviders with ControlContainer and NgForm fixed it."
