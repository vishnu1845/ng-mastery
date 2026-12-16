## Definition

**Generics** let us write **reusable code that works with any type** while still keeping type safety. We pass the type as a parameter, usually written as `<T>`.

## Example

```ts
// GENERIC FUNCTION
function first<T>(items: T[]): T | undefined {
  return items[0];
}
first([1, 2, 3]);      // number
first(['a', 'b']);     // string

// GENERIC INTERFACE: one shape for every API response
interface ApiResponse<T> {
  data: T;
  message: string;
}
getUsers() {
  return this.http.get<ApiResponse<User[]>>('/api/users');
}

// CONSTRAINT: T must have an id
function findById<T extends { id: number }>(list: T[], id: number) {
  return list.find(item => item.id === id);
}
```

## We already use generics everywhere in Angular

`signal<User[]>([])`, `http.get<User>()`, `Observable<T>`, `input<string>()`, `output<number>()`.

## Say it like this

**Q: What are generics in TypeScript?**

"Generics let me write one function or class that works with many types without losing type safety. Instead of separate code for users and products, I write it once with a type parameter T. Angular uses them everywhere, like http.get<User[]>() or signal<User[]>([]), so the data is fully typed."
