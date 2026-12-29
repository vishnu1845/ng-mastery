# Write: First the user, then the orders

The orders need the user's id. Write it as one stream, without a `subscribe` inside a `subscribe`.

## Code

```ts
import { delay, of, switchMap } from 'rxjs';

const getUser = (name: string) => of({ id: 7, name }).pipe(delay(30));
const getOrders = (userId: number) => of([`order of user ${userId}`]).pipe(delay(30));

getUser('Nezuko').subscribe((user) => {
  console.log('orders of', user.name, '?');
});
```

## Solution

```ts
import { delay, of, switchMap } from 'rxjs';

const getUser = (name: string) => of({ id: 7, name }).pipe(delay(30));
const getOrders = (userId: number) => of([`order of user ${userId}`]).pipe(delay(30));

getUser('Nezuko')
  .pipe(switchMap((user) => getOrders(user.id)))
  .subscribe((orders) => console.log(orders[0]));
```

## Checks

- The orders of the right user arrive | wait 200 | log "order of user 7"
- There is one subscribe | code has "switchMap((user)"

## Hint

`getUser(…).pipe(switchMap((user) => …))`: return the second request from the function.

## Why

The second call needs something from the first, so it goes **inside** a flattening operator. One subscription means one place for errors, and one thing to cancel. When the calls don't need each other, use `forkJoin`.
