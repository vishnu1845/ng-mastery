## Definition

Both `type` and `interface` are used to **define the shape of data** in TypeScript, like the structure of an object. The difference is that `interface` is mainly used for objects and classes and supports **declaration merging**. A `type` is more flexible because, along with objects, it can also define **unions, intersections, primitives, and tuples**, which an interface cannot.

## Example

```ts
// OBJECT SHAPE: both work the same
interface User {
  name: string;
  age: number;
}
type UserType = { name: string; age: number };

// ONLY TYPE: unions, primitives, tuples
type Status = 'active' | 'inactive';
type ID = string | number;

// ONLY INTERFACE: declaration merging
interface Box {
  width: number;
}
interface Box {
  height: number;
} // Box now has width + height

// EXTENDING: different syntax
interface Admin extends User {
  role: string;
} // interface → extends
type AdminType = UserType & { role: string }; // type → &
```

## Comparison

|                              | `interface` | `type`                 |
| ---------------------------- | ----------- | ---------------------- |
| Object shapes                | ✅          | ✅                     |
| Unions / primitives / tuples | ❌          | ✅                     |
| Declaration merging          | ✅          | ❌                     |
| Extend                       | `extends`   | `&` (intersection)     |
| Class can `implements`       | ✅          | ✅ (object types only) |

## Say it like this

**Q: What is the difference between interface and type?**

"Both describe the shape of data. I use interface for objects and API models, because it is clean and can be extended or merged. I use type when I need unions, intersections or a name for a primitive, like a status that is 'active' or 'inactive'. For plain objects both work, so I stay consistent."
