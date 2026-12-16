import {
  afterNextRender,
  Component,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
} from '@angular/core';
import { Observable } from 'rxjs';
import { webSocket } from 'rxjs/webSocket';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure } from '../../32-template-driven-forms/_shared/mount';
import { wait } from '../../36-change-detection/_shared/zone-app';
import { FakePriceServer, PriceCommand, PriceUpdate } from './fake-price-server';
import { LivePrices } from './live-prices';
import { PriceFeed, RECONNECT_MS, SOCKET_CTOR } from './price-feed';

const socketFromServer = { provide: SOCKET_CTOR, useFactory: () => inject(FakePriceServer).Socket };

const commands = (server: FakePriceServer) =>
  server.received.map((command) => `${command.type} ${command.dish}`).join(', ');

@Component({
  selector: 'app-websocket-live-demo',
  imports: [CaseList, LivePrices],
  providers: [FakePriceServer, PriceFeed, socketFromServer],
  templateUrl: './websocket-live-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class WebsocketLiveDemo {
  private readonly env = inject(EnvironmentInjector);
  protected readonly server = inject(FakePriceServer);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ticking = setInterval(() => this.server.tick(), 1000);
      destroyRef.onDestroy(() => clearInterval(ticking));
    });
  }

  /** A new server and feed for one case; reconnects after 50 ms. */
  private async feed(
    run: (feed: PriceFeed, server: FakePriceServer, env: EnvironmentInjector) => Promise<string>,
  ) {
    const injector = createEnvironmentInjector(
      [FakePriceServer, PriceFeed, socketFromServer, { provide: RECONNECT_MS, useValue: 50 }],
      this.env,
    );
    try {
      return await run(injector.get(PriceFeed), injector.get(FakePriceServer), injector);
    } finally {
      injector.destroy();
    }
  }

  protected readonly cases: Case[] = [
    {
      code: "feed.price('RAMEN').subscribe(...)",
      run: () =>
        this.feed(async (feed, server) => {
          const prices: number[] = [];
          const subscription = feed.price('RAMEN').subscribe((update) => prices.push(update.price));
          const before = feed.status();
          await wait(30);
          subscription.unsubscribe();
          return `status: ${before} → live · connections: ${server.connections()} · server got: ${commands(server).split(', ')[0]} · first price: ${prices[0]}`;
        }),
    },
    {
      code: 'Then server.tick() twice',
      run: () =>
        this.feed(async (feed, server) => {
          const prices: number[] = [];
          const subscription = feed.price('RAMEN').subscribe((update) => prices.push(update.price));
          await wait(30);
          server.tick();
          server.tick();
          subscription.unsubscribe();
          return `RAMEN prices: ${prices.join(' → ')}`;
        }),
    },
    {
      code: 'Watch RAMEN and GYOZA at the same time',
      run: () =>
        this.feed(async (feed, server) => {
          const seen: string[] = [];
          const ramen = feed
            .price('RAMEN')
            .subscribe((update) => seen.push(`${update.dish} ${update.price}`));
          const gyoza = feed
            .price('GYOZA')
            .subscribe((update) => seen.push(`${update.dish} ${update.price}`));
          await wait(30);
          server.tick();
          const open = server.open;
          const got = commands(server);
          ramen.unsubscribe();
          gyoza.unsubscribe();
          return `sockets: ${open} · server got: ${got} · updates: ${seen.join(', ')}`;
        }),
    },
    {
      code: 'Stop watching GYOZA, then RAMEN',
      run: () =>
        this.feed(async (feed, server) => {
          const ramen = feed.price('RAMEN').subscribe();
          const gyoza = feed.price('GYOZA').subscribe();
          await wait(30);
          gyoza.unsubscribe();
          const afterGyoza = server.open;
          ramen.unsubscribe();
          await wait(10);
          return `after GYOZA: ${afterGyoza} socket open · after RAMEN: ${server.open} open, status ${feed.status()} · server got: ${commands(server)}`;
        }),
    },
    {
      code: 'The connection drops (server.drop()): retry after 50 ms',
      run: () =>
        this.feed(async (feed, server) => {
          const prices: number[] = [];
          const subscription = feed.price('RAMEN').subscribe((update) => prices.push(update.price));
          await wait(30);
          server.drop();
          const during = feed.status();
          await wait(120);
          server.tick();
          const after = feed.status();
          const got = commands(server);
          subscription.unsubscribe();
          return `status: ${during} → ${after} · connections: ${server.connections()} · server got: ${got} · prices: ${prices.join(', ')}`;
        }),
    },
    {
      code: 'The same drop with no retry',
      run: () =>
        this.feed(async (_feed, server) => {
          const socket = webSocket<PriceUpdate | PriceCommand>({
            url: 'wss://prices.example/live',
            WebSocketCtor: server.Socket,
          });
          let ended = '';
          const prices = socket.multiplex(
            () => ({ type: 'subscribe', dish: 'RAMEN' }),
            () => ({ type: 'unsubscribe', dish: 'RAMEN' }),
            () => true,
          ) as Observable<PriceUpdate>;
          prices.subscribe({
            error: (event: { code: number; reason: string }) =>
              (ended = `error ${event.code} ${event.reason}`),
          });
          await wait(30);
          server.drop();
          await wait(120);
          return `the stream ended: ${ended} · connections: ${server.connections()} (no reconnect)`;
        }),
    },
    {
      code: 'socket.next(...) while the socket is still connecting',
      run: () =>
        this.feed(async (_feed, server) => {
          const socket = webSocket<PriceUpdate | PriceCommand>({
            url: 'wss://prices.example/live',
            WebSocketCtor: server.Socket,
          });
          const subscription = socket.subscribe();
          socket.next({ type: 'subscribe', dish: 'MOCHI' });
          const early = server.received.length;
          await wait(30);
          subscription.unsubscribe();
          return `server got at once: ${early} · after the open: ${commands(server)}`;
        }),
    },
    {
      code: 'The price board is destroyed (the user leaves the page)',
      run: () =>
        this.feed(async (_feed, server, env) => {
          let during = 0;
          await measure(LivePrices, env, async (box) => {
            box.instance.toggle('RAMEN');
            box.instance.toggle('MOCHI');
            await wait(30);
            during = server.open;
          });
          await wait(10);
          return `sockets open while on the page: ${during} · after leaving: ${server.open}`;
        }),
    },
  ];
}
