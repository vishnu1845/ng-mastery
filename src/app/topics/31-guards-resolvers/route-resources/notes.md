## Definition

**Route [[resource|resources]]** (Angular 22.2, **developer preview**) let a [[route|route]] create **resources** (topic 27) from its params with a **`resources`** function, enabled with **`withRouterResources()`**. By default each one is **blocking**: the navigation waits until it has loaded, like a [[resolver|resolver]], and the page's input gets the **value**. Wrapped in **`nonBlocking()`**, the navigation completes at once and the input gets the **Resource** itself, which fills in later. Unlike a resolver, the resource keeps following the params.

## Example

```ts
provideRouter(routes, withRouterResources(), withComponentInputBinding());

{
  path: 'users/:id',
  component: UserPage,
  resources: ({ params }) => ({
    // BLOCKING: the navigation waits, the input gets the value
    user: httpResource<User>(() => `api/users/${params()['id']}`),

    // NON-BLOCKING: the page opens at once, the input gets the Resource
    posts: nonBlocking(httpResource<Post[]>(() => `api/posts?userId=${params()['id']}`)),
  }),
}

export class UserPage {
  readonly user = input.required<User>();
  readonly posts = input.required<Resource<Post[] | undefined>>();
}
```

## Key points

- **Measured in test apps** (the loader takes 300 ms; open `/users/1`, then `/users/2`):

  | Resource        | Navigation took | The page's input right away       | 400 ms later                   |
  | --------------- | --------------- | --------------------------------- | ------------------------------ |
  | blocking        | **~300 ms**     | the value "Naruto"                | "Naruto"                       |
  | `nonBlocking()` | **~0 ms**       | a Resource, its value `undefined` | a Resource, its value "Naruto" |

  The second navigation (`/users/2`) did the same: "Goku" after ~300 ms, or at once and filled in later.

- **Blocking ≈ a resolver** (data ready on the first render), **non-blocking ≈ loading in the page** (topic 27), chosen per resource, on the route.
- **The `resources` function gets [[signal|signals]]**: `params`, `queryParams`, `fragment`, `data`. Resources built from them reload when they change, and a resource in the error state reloads on the next navigation.
- **A child route can use its parent's resources** (v22.3): the context also has a `resources` signal with the resources of ancestor routes. Read it only inside a resource's params function, like `chain(resources()['user'])`, never directly in the `resources` function body, because a parent may still be setting up (reading it there throws a runtime error).
- **A blocking resource that fails** fails the navigation, like a throwing resolver.
- **Developer preview**: the API may still change. Resolvers and resources inside [[component|components]] remain the stable choices.

## Say it like this

**Q: What are route resources in Angular?**

"Route resources let a route load data with resources built from its params. By default they are blocking: the navigation waits, like with a resolver, and the page gets the value. With nonBlocking, the page opens at once and the data fills in later. Unlike a resolver, the data also follows later param changes."
