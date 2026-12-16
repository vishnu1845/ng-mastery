## Definition

A [[resource|resource]]'s value is **writable**: **`set(value)`** replaces it and **`update(fn)`** changes it, just like a [[signal|signal]]. The status becomes **`local`**, any load in progress is **aborted**, and the next params change or `reload()` loads from the server again. This is how you do an **optimistic update**: show the change at once, save it, and `reload()` if the save fails.

## Example

```ts
readonly profile = httpResource<User>(() => 'api/users/3');

rename(name: string): void {
  // 1. SHOW IT NOW
  this.profile.update((user) => (user ? { ...user, name } : user));

  // 2. SAVE IT (httpResource is for reading; saves use HttpClient)
  this.http.patch<User>('api/users/3', { name }).subscribe({
    // 3. UNDO IT: load the real server value again
    error: () => this.profile.reload(),
  });
}
```

## Key points

- **Measured in the demo:**

  | What happened                      | Status history                      | `value().name`                         |
  | ---------------------------------- | ----------------------------------- | -------------------------------------- |
  | load, then rename and save         | `idle → loading → resolved → local` | Naruto the Seventh                     |
  | rename again, the save fails (500) | `… → local → reloading → resolved`  | Naruto the Seventh (server value back) |

- **`set()` during a load** (600 ms load, `set()` after 100 ms): status `local`, value "Set by hand", and the load **was aborted** ([[abort-signal|`abortSignal`]] fired). The late answer never overwrote it.
- **New params win:** after `set()`, changing the id gave `local "Set by hand"`, then `resolved "Goku"`. A local value lasts only until the next load.
- **After a successful save the status stays `local`.** That's fine: the value is right. Call `reload()` if you want the server's version (for example, fields the server fills in).
- **Who can write:** `resource()`, [[rx-resource|`rxResource()`]] and [[http-resource|`httpResource()`]] return a writable `ResourceRef`. `resourceFromSnapshots()` returns a read-only `Resource`. From a [[service|service]], expose `.asReadonly()` so [[component|components]] can't call `set()`.

## Say it like this

**Q: Can you change a resource's value yourself?**

"Yes, a resource's value is writable with set and update. The status becomes local and any running load is aborted, so a late answer can't overwrite it. I use this for optimistic updates: change the value at once, save with HttpClient, and if the save fails, call reload() to restore the server value."
