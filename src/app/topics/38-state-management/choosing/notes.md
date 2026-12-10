## Definition

**Choosing a state tool** means matching the tool to where the state lives and how hard it is to manage, not to the size of the company. The usual ladder: **a [[signal|signal]] in the [[component|component]]** → **a [[service|service]] with signals** → **[[ngrx|NgRx]] [[signal-store|SignalStore]]** → **NgRx Store** ([[action|actions]], [[reducer|reducers]], [[ngrx-selector|selectors]], [[ngrx-effect|effects]]). URL state goes in the **router**, and server data in **[[http-resource|`httpResource()`]] / [[resource|`resource()`]]**, shared through a service when needed. Climb only when the current step starts to hurt.

## Example

```ts
// 1. Local: one component
readonly open = signal(false);

// 2. Shared and simple: a service with signals
@Service() export class CartStore { private readonly lines = signal<CartLine[]>([]); ... }

// 3. Shared with async logic and derived values: SignalStore
export const CartStore = signalStore({ providedIn: 'root' }, withState(...), withMethods(...));

// 4. Big app, many teams, a log of every change: NgRx Store
this.store.dispatch(CartActions.addItem({ product }));
```

## Key points

- **Measured in the demo** (the same 3 adds: Keyboard, Keyboard, Mouse):

  | Approach                             | Result                                               |
  | ------------------------------------ | ---------------------------------------------------- |
  | Service with signals                 | 3 items · $123.00                                    |
  | Service with a BehaviorSubject       | 3 items · $123.00                                    |
  | NgRx Store (3 × `dispatch(addItem)`) | 3 items · $123.00 · and a log of 3 actions to replay |
  | NgRx SignalStore                     | 3 items · $123.00                                    |

- **They all give the same answer** (measured). The difference is the code around it: how many files, how strict the data flow is, and what tools you get.
- **Service with signals:** no [[library|library]], one file. Best default for most apps and teams.
- **[[behavior-subject|BehaviorSubject]] service:** the same idea from before signals. Fine in existing code; new code usually uses signals, with RxJS kept for streams ([[debouncing|debounce]], cancel, retry).
- **SignalStore:** structure without actions: state, computed, methods, hooks, [[rx-method|`rxMethod`]], entities, and reusable features. A good step up when services grow messy.
- **NgRx Store:** every change is an action, so you get a full log, Redux DevTools time travel, and effects for all async work. Worth it for large apps with many teams; heavy for small ones.
- **Server data is not app state:** caching it in a global store means writing loading, error and refresh logic by hand. A resource in a service is often enough.
- **Interview angle:** say what you'd pick and why ("who needs it, how long it lives, how complex the changes are"), not "always NgRx" or "never NgRx".

## Say it like this

"I choose state tools by who needs the state and how complex its changes are. One component means a local signal. Shared and simple means a root service with signals, enough for most apps. When it grows async logic and derived values, I use NgRx SignalStore. For large apps with many teams that need an action log and DevTools, NgRx Store. Server data goes in resources. In my demo, the same three adds gave 3 items and 123 dollars in all four approaches; only the code around it differed."
