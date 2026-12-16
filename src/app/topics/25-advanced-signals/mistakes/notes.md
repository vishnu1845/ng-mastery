## Definition

Most [[signal|signal]] bugs come from five mistakes: **forgetting the `()`** when reading, **mutating** an object instead of replacing it, **reading a signal after `await`** in an effect, **writing a signal inside [[computed|`computed()`]]** or a [[template|template]], and creating an **[[effect|`effect()`]] outside an [[injection-context|injection context]]**. The first three fail silently; the last two throw.

## Example

```ts
// 1. ❌ if (this.isAdmin)          ✅ if (this.isAdmin())
// 2. ❌ items.update((list) => { list.push(item); return list; })
//    ✅ items.update((list) => [...list, item])
// 3. ❌ effect(async () => { await save(); log(user()); })
//    ✅ effect(() => { const name = user(); untracked(() => save(name)); })
// 4. ❌ computed(() => { lastTotal.set(sum); return sum; })
//    ✅ computed(() => sum)   // and no writes
// 5. ❌ onClick() { effect(...) }
//    ✅ a field or the constructor, or effect(fn, { injector })
```

## Key points

- **Measured in the demo**, each mistake run for real:

  | Mistake                                       | What happened                                                             |
  | --------------------------------------------- | ------------------------------------------------------------------------- |
  | `if (isAdmin)` with `isAdmin = signal(false)` | the admin menu **showed**: a function is always truthy                    |
  | `list.push('Mouse'); return list;`            | `count()` stayed **1** with 2 items: same array, no change seen           |
  | `user()` read after `await` in an effect      | the effect ran **1** time; changing `user` didn't re-run it               |
  | `lastTotal.set()` inside `computed()`         | throws **NG0600** "Writing to signals is not allowed in a `computed`"     |
  | `effect()` inside a click handler             | throws **NG0203** "effect() can only be used within an injection context" |

- **Missing `()`**: in a template it's caught at build time (topic 07); in [[typescript|TypeScript]] `if (signal)` gives **TS2774** "This condition will always return true". A plain `const check: unknown = isAdmin` hides it, as the demo does on purpose.
- **Only signals read synchronously are tracked.** Anything after `await`, inside `setTimeout`, or in a `.then()` runs after tracking has stopped. Read first, then do the async work.
- **Writes in a template** are NG0600 too: a method called from `{{ }}` must only read. Use a `computed()` instead.
- **Related traps** covered elsewhere: an effect that only copies a signal (lesson "computed vs effect vs linkedSignal"), new objects that notify for nothing (lesson "Signal equality"), and hidden reads in called functions (lesson "untracked()").

## Say it like this

**Q: What are common mistakes with signals?**

"Forgetting the parentheses, so a check on the signal itself is always true. Mutating an array, so nothing notices. Reading a signal after await in an effect, so it isn't tracked. Writing to a signal inside computed, which throws. And creating an effect outside an injection context. The silent ones are the most dangerous."
