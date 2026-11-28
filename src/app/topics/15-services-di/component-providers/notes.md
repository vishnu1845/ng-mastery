## Definition

Providing a [[service|service]] in a [[component|component]]'s **`providers`** array gives **every instance of that component its own service instance**, shared with its children and destroyed with the component.

Angular's DI is **hierarchical**: injectors form a tree matching the component tree. When a component asks for a service, Angular looks in its **own injector first, then walks up parent by parent**, up to the root injector. The **first match wins**.

## Example

```ts
@Component({
  selector: 'app-chat-room',
  providers: [MessageStore], // 👈 a new MessageStore for each room
  template: `
    <app-message-list />
    <app-message-input />
  `,
})
export class ChatRoom {}
```

## Key points

- **Measured in the demo:**

  | Component                    | Its `MessageStore`                     |
  | ---------------------------- | -------------------------------------- |
  | Konoha room, list and input  | `#2`, shared by both                   |
  | Paradis room, list and input | `#3`, its own messages                 |
  | Lobby (no `providers`)       | `#1`, the root instance                |
  | Remove the last room         | `#3` destroyed (its `ngOnDestroy` ran) |
  | Add a room                   | A fresh `#4`                           |

- **The same class can exist many times.** `MessageStore` is a root `@Service()`, but each room's `providers` shadows it for that room and its children. The lobby, outside any room, still gets the root one.
- **Lifetime follows the component.** The room's store is created with the room and destroyed with it, so `ngOnDestroy` in the service runs then.
- **Children share it** because they find it first when walking up: the list and the input both reach the room's copy.
- **Use it for state of one instance** of a screen or widget: a form draft, a wizard's steps, one tab's filters, or each row of an editable table.
- `viewProviders`, route-level [[provider|providers]] and the `self` / `skipSelf` modifiers are in Topic 16.

## Say it like this

"If I put a service in a component's providers array, every instance of that component gets its own copy of the service, shared with its children and destroyed with it. That works because Angular's DI is hierarchical: when something asks for a service, Angular checks the component's own injector first and walks up to the root, and the first match wins. So a component-level provider shadows the root singleton for that subtree, while the rest of the app still uses the root instance. I use it for state that belongs to one instance, like one chat room or one form wizard."
