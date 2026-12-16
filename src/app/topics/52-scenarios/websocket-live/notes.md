## Definition

A **[[websocket]]** keeps one connection open so the **server can push** updates (prices, chat, scores) the moment they happen, with no [[polling]]. RxJS has **`webSocket()`**: a [[subject]] you subscribe to for messages and call `next()` on to send. Its **`multiplex()`** runs many logical streams over **one** socket: subscribing sends a "subscribe" message, unsubscribing sends "unsubscribe", and when the last stream unsubscribes the socket closes. A dropped connection is an error, so **[[retry|`retry({ delay })`]]** reconnects and subscribes again.

## Example

```ts
@Injectable({ providedIn: 'root' })
export class PriceFeed {
  readonly status = signal<'idle' | 'connecting' | 'live' | 'reconnecting'>('idle');

  private readonly socket = webSocket<PriceUpdate | PriceCommand>({
    url: 'wss://prices.example/live',
    openObserver: { next: () => this.status.set('live') },
    closeObserver: { next: (event) => this.status.set(event.wasClean ? 'idle' : 'reconnecting') },
  });

  price(dish: Dish): Observable<PriceUpdate> {
    return (
      this.socket.multiplex(
        () => ({ type: 'subscribe', dish }), // sent when someone subscribes
        () => ({ type: 'unsubscribe', dish }), // sent when they unsubscribe
        (message) => 'price' in message && message.dish === dish, // only this dish's messages
      ) as Observable<PriceUpdate>
    ).pipe(
      // The connection dropped: wait, then subscribe again (a new socket, "subscribe" sent again)
      retry({ delay: () => timer(1000) }),
    );
  }
}

// In a component: the subscription ends with the component, so the socket can close
readonly ramen = toSignal(inject(PriceFeed).price('RAMEN'));
```

## Key points

- **Measured in the demo** (a fake socket server in the page; the price board updates every second):

  | Measured                                  | Result                                                                                                             |
  | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
  | `feed.price('RAMEN').subscribe()`         | connecting → live · 1 connection · server got: subscribe RAMEN · first price 980                                   |
  | Then two server ticks                     | RAMEN 980 → 985 → 990                                                                                              |
  | Watch RAMEN and GYOZA at once             | **1 socket** · subscribe RAMEN, subscribe GYOZA · updates arrive mixed: RAMEN 980, GYOZA 420, RAMEN 985, GYOZA 418 |
  | Stop GYOZA, then RAMEN                    | after GYOZA: 1 socket open · after RAMEN: **0** open, status idle · unsubscribe GYOZA, unsubscribe RAMEN sent      |
  | The connection drops, retry after 50 ms   | reconnecting → live · 2 connections · subscribe RAMEN sent again · prices 980, 980, 985                            |
  | The same drop with no `retry`             | the stream ends with error 1006 · 1 connection, never reconnects                                                   |
  | `socket.next(...)` while still connecting | the server got 0 messages at once · "subscribe MOCHI" after the open (RxJS buffers it)                             |
  | The price board is destroyed              | 1 socket open on the page · 0 after leaving                                                                        |

- **One socket, many streams.** Opening a socket per widget wastes connections; `multiplex` shares one and keeps each stream's messages apart with the filter function.
- **Lazy and ref-counted:** `webSocket()` connects on the first subscribe and closes after the last unsubscribe. Unsubscribe when the page closes ([[to-signal|`toSignal`]], `takeUntilDestroyed`, or the `async` [[pipe|pipe]]) or the socket stays open.
- **Reconnect on drops.** A drop (close code 1006) is an error that ends the stream for good. `retry({ delay })` re-subscribes, which opens a new socket and resends "subscribe". Real apps add backoff (1 s, 2 s, 4 s… with a cap) and show the status.
- **Messages sent early are buffered** until the socket opens, so `next()` right after creating it is safe.
- **[[ssr]]:** there's no `WebSocket` on the server. Start the feed in the browser only (`afterNextRender`, or check the platform), and leave the [[prerendering|prerendered]] page without live prices.
- **WebSocket vs polling vs Server-Sent Events:** polling is simplest but late; SSE (`EventSource`) is one-way server → browser over plain HTTP and reconnects by itself; WebSocket is two-way and the fastest. Pick WebSocket for chat, games and trading screens.
- **Security:** use `wss://`, send the auth token in the first message or a cookie (not in the URL, which ends up in logs), and check permissions on the server for every subscribe.
- For tests and this demo, `webSocket({ WebSocketCtor })` takes any class that behaves like `WebSocket`, so a fake server can stand in for the real one.

## Say it like this

"For live prices I use RxJS webSocket in a service and multiplex one stream per item over a single connection: subscribing sends a subscribe message, unsubscribing sends unsubscribe, and the socket closes after the last one. A drop is an error, so retry with a delay reconnects and subscribes again. Components read it with toSignal, so leaving the page unsubscribes. In the demo, two dishes shared one socket, leaving the page closed it, and a dropped connection came back live with subscribe RAMEN sent again."
