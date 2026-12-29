import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { BOX, drawGraph, MAX_NODES, readSignals, type SignalGraph } from './signal-graph';

/** How often the running app is read. Reading is cheap, and only happens while this is open. */
const EVERY = 150;
/** How long something that changed stays lit. */
const GLOW = 1200;

/**
 * The signals of the running app as a picture: who reads whom, their values, and what lights up
 * after a click. Made with the same debug function as Angular DevTools.
 */
@Component({
  selector: 'app-signals-view',
  styleUrl: './signals-view.scss',
  templateUrl: './signals-view.html',
})
export class SignalsView {
  /** The window the app runs in. A new one after every run. */
  readonly app = input.required<Window | null>();

  protected readonly box = BOX;
  protected readonly max = MAX_NODES;
  private readonly graph = signal<SignalGraph>({ nodes: [], edges: [] }, { equal: sameGraph });
  protected readonly picture = computed(() => drawGraph(this.graph()));

  /** The epoch each node had when it was first seen, to count changes from there. */
  private readonly start = new Map<string, number>();
  private readonly changedAt = signal<ReadonlyMap<string, number>>(new Map());
  private readonly now = signal(0);
  protected readonly lit = computed(
    () =>
      new Set(
        [...this.changedAt()].filter(([, time]) => this.now() - time < GLOW).map(([id]) => id),
      ),
  );

  constructor() {
    let timer: ReturnType<typeof setInterval>;
    afterNextRender(() => {
      this.read();
      timer = setInterval(() => this.read(), EVERY);
    });
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected changes = ({ id, epoch }: { id: string; epoch: number }) =>
    epoch - (this.start.get(id) ?? epoch);

  protected short = (text: string, length: number) =>
    text.length > length ? `${text.slice(0, length - 1)}…` : text;

  private read(): void {
    const app = this.app();
    const next = app ? readSignals(app) : { nodes: [], edges: [] };
    const before = new Map(this.graph().nodes.map(({ id, epoch }) => [id, epoch]));
    this.now.set(performance.now());

    const changed = new Set<string>();
    for (const { id, epoch } of next.nodes) {
      if (!this.start.has(id)) this.start.set(id, epoch);
      else if (before.has(id) && before.get(id) !== epoch) changed.add(id);
    }
    if (changed.size) {
      // Angular keeps no count for a template: it is refreshed when something it reads changed
      for (const { id, kind } of next.nodes) {
        const reads = next.edges.filter(({ to }) => to === id);
        if (kind === 'template' && reads.some(({ from }) => changed.has(from))) changed.add(id);
      }
      this.changedAt.update(
        (all) => new Map([...all, ...[...changed].map((id) => [id, this.now()] as const)]),
      );
    }
    this.graph.set(next);
  }
}

const sameGraph = (a: SignalGraph, b: SignalGraph) => JSON.stringify(a) === JSON.stringify(b);
