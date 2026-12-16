import { inject, Injectable, InjectionToken, signal } from '@angular/core';
import { Observable, retry, timer } from 'rxjs';
import { webSocket } from 'rxjs/webSocket';
import { Dish, PriceCommand, PriceUpdate } from './fake-price-server';

/** The WebSocket class to use (the browser's by default; the demo passes a fake one). */
export const SOCKET_CTOR = new InjectionToken<typeof WebSocket>('SOCKET_CTOR', {
  factory: () => WebSocket,
});

/** Milliseconds before reconnecting after the connection drops. */
export const RECONNECT_MS = new InjectionToken<number>('RECONNECT_MS', { factory: () => 1000 });

export type FeedStatus = 'idle' | 'connecting' | 'live' | 'reconnecting';

/**
 * One WebSocket for the whole app. Each dish is a multiplexed stream on it: subscribing sends
 * "subscribe", unsubscribing sends "unsubscribe", and the last unsubscribe closes the socket.
 */
@Injectable()
export class PriceFeed {
  private readonly reconnectMs = inject(RECONNECT_MS);
  readonly status = signal<FeedStatus>('idle');

  private readonly socket = webSocket<PriceUpdate | PriceCommand>({
    url: 'wss://prices.example/live',
    WebSocketCtor: inject(SOCKET_CTOR),
    openObserver: { next: () => this.status.set('live') },
    closeObserver: {
      next: (event) => this.status.set(event.wasClean ? 'idle' : 'reconnecting'),
    },
  });

  price(dish: Dish): Observable<PriceUpdate> {
    if (this.status() === 'idle') this.status.set('connecting');
    return (
      this.socket.multiplex(
        () => ({ type: 'subscribe', dish }),
        () => ({ type: 'unsubscribe', dish }),
        (message) => 'price' in message && message.dish === dish,
      ) as Observable<PriceUpdate>
    ).pipe(
      // The connection dropped: wait, then subscribe again (a new socket, "subscribe" sent again)
      retry({ delay: () => timer(this.reconnectMs) }),
    );
  }
}
