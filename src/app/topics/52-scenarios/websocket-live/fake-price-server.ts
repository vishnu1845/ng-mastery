import { Injectable, signal } from '@angular/core';

export type Dish = 'RAMEN' | 'GYOZA' | 'MOCHI';

/** What the server pushes: one dish's new price, in yen. */
export interface PriceUpdate {
  dish: Dish;
  price: number;
}

/** What the client sends: start or stop updates for one dish. */
export interface PriceCommand {
  type: 'subscribe' | 'unsubscribe';
  dish: Dish;
}

const START: Record<Dish, number> = { RAMEN: 980, GYOZA: 420, MOCHI: 300 };
const STEP: Record<Dish, number> = { RAMEN: 5, GYOZA: -2, MOCHI: 1 };

/** The browser side of one connection, shaped like a WebSocket (only what RxJS uses). */
class FakeSocket {
  readyState = 0; // CONNECTING
  binaryType = 'blob';
  onopen: ((event: unknown) => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number; reason: string; wasClean: boolean }) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  readonly dishes = new Set<Dish>();

  constructor(
    readonly url: string,
    private readonly server: FakePriceServer,
  ) {
    server.accept(this);
    setTimeout(() => {
      if (this.readyState !== 0) return;
      this.readyState = 1; // OPEN
      this.onopen?.({ type: 'open' });
    }, 10);
  }

  send(data: string): void {
    if (this.readyState !== 1) throw new Error('The socket is not open');
    this.server.receive(this, JSON.parse(data) as PriceCommand);
  }

  close(code = 1000, reason = ''): void {
    if (this.readyState === 3) return;
    this.readyState = 3; // CLOSED
    this.server.forget(this);
    setTimeout(() => this.onclose?.({ code, reason, wasClean: true }));
  }

  /** The network went away: closed without a clean goodbye. */
  lose(): void {
    this.readyState = 3;
    this.server.forget(this);
    this.onclose?.({ code: 1006, reason: 'connection lost', wasClean: false });
  }
}

/** A WebSocket class whose sockets connect to `server`. */
function socketsFor(server: FakePriceServer): typeof WebSocket {
  return class extends FakeSocket {
    constructor(url: string) {
      super(url, server);
    }
  } as unknown as typeof WebSocket;
}

/**
 * A pretend price server living in this page, so the demo needs no backend. A real app gives
 * webSocket() a wss:// URL; here webSocket() gets `Socket` as its WebSocketCtor.
 */
@Injectable()
export class FakePriceServer {
  /** Every command clients sent, in order. */
  readonly received: PriceCommand[] = [];
  readonly connections = signal(0);
  private readonly sockets = new Set<FakeSocket>();
  private readonly prices = { ...START };

  /** Give this to webSocket({ WebSocketCtor }). */
  readonly Socket = socketsFor(this);

  get open(): number {
    return this.sockets.size;
  }

  accept(socket: FakeSocket): void {
    this.connections.update((count) => count + 1);
    this.sockets.add(socket);
  }

  forget(socket: FakeSocket): void {
    this.sockets.delete(socket);
  }

  receive(socket: FakeSocket, command: PriceCommand): void {
    this.received.push(command);
    if (command.type === 'subscribe') {
      socket.dishes.add(command.dish);
      this.push(socket, command.dish); // the current price at once
    } else {
      socket.dishes.delete(command.dish);
    }
  }

  /** Prices move one step; every socket gets the dishes it subscribed to. */
  tick(): void {
    for (const dish of Object.keys(STEP) as Dish[]) this.prices[dish] += STEP[dish];
    for (const socket of this.sockets) for (const dish of socket.dishes) this.push(socket, dish);
  }

  /** Every connection drops, like Wi-Fi going away. */
  drop(): void {
    for (const socket of [...this.sockets]) socket.lose();
  }

  private push(socket: FakeSocket, dish: Dish): void {
    const update: PriceUpdate = { dish, price: this.prices[dish] };
    socket.onmessage?.({ data: JSON.stringify(update) });
  }
}
