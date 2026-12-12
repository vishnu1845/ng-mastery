## Definition

A model property that is an **array** becomes an **array field**: you can read its **`length`**, index it (`team.members[0]`) and loop over it with **`@for`**. **`applyEach(path, rules)`** attaches rules to **every item**, including items added later. You add and remove items by **changing the model**; the fields follow. Rules on the array itself (`validate`, `minLength`, `maxLength`) check the list as a whole.

## Example

```ts
readonly model = signal({ name: 'Team 7', members: [{ name: 'Naruto', role: 'Ninja' }] });

readonly team = form(this.model, (path) => {
  applyEach(path.members, (member) => {
    required(member.name, { message: 'Every member needs a name.' });
  });
  maxLength(path.members, 4); // a rule for the whole list
});

add() {
  this.model.update((team) => ({ ...team, members: [...team.members, { name: '', role: '' }] }));
}
remove(i: number) {
  this.model.update((team) => ({ ...team, members: team.members.filter((_, j) => j !== i) }));
}
```

<!-- prettier-ignore -->
```html
@for (member of team.members; track member; let i = $index) {
  <input [formField]="member.name" />
  <button type="button" (click)="remove(i)">Remove</button>
}
```

## Key points

- **Measured in the demo** (Naruto and Sakura to start):

  | Case                                         | Result                                                                                                            |
  | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
  | `team.members.length`, `[1].name().value()`  | 2, "Sakura"; 2 rows rendered                                                                                      |
  | `add()`                                      | 3 rows; the new item already has "Every member needs a name."; form invalid                                       |
  | `add()` three times (five members)           | the array's own error "At most four members."                                                                     |
  | Type "Sai" in member 2, then remove member 1 | model `[{ name: 'Sai', role: 'Medic' }]`; **the same input element** and **the same field tree** moved to index 0 |

- **Change the model, not the fields:** there is no `push()` on the form; `model.update()` with a new array is the whole API.
- **Fields keep their identity** when items move, so `track member` keeps each row's [[dom|DOM]] element (and its focus and state) when earlier items are removed.
- **`applyEach` covers future items:** no need to attach rules when adding.
- **Compare with [[reactive-form|reactive forms]]:** no [[form-array|`FormArray`]] to keep in sync with the data; loading a server list is just `model.set(data)`.

## Say it like this

"In Signal Forms an array in the model becomes an array field: it has a length, items I can index, and I loop over it with @for. applyEach attaches rules to every item, including ones added later. To add or remove, I just update the model; there's no FormArray to sync. In my demo a new member immediately had its required error, a fifth member triggered the list's max rule, and removing the first member moved the same field and the same input element to index 0."
