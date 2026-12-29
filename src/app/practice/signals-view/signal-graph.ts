/** What Angular's debug tools say about one signal, computed, effect or template. */
export interface SignalNode {
  id: string;
  kind: string;
  name: string;
  value: string;
  /** Goes up with every new value (or run, for an effect). */
  epoch: number;
}

export interface SignalGraph {
  nodes: SignalNode[];
  /** Ids: `from` is read by `to`. */
  edges: { from: string; to: string }[];
}

/** The part of `window.ng` we use. Angular adds it to every app in development mode. */
interface AngularDebug {
  getComponent(element: Element): object | null;
  getInjector(element: Element): unknown;
  ɵgetSignalGraph(injector: unknown): {
    nodes: { id: string; kind: string; label?: string; value?: unknown; epoch: number }[];
    edges: { producer: number; consumer: number }[];
  };
}

/** More than this is a hairball, not a picture. */
export const MAX_NODES = 24;

/** The signals of the running app: the first component of every class, and all they read. */
export function readSignals(app: Window): SignalGraph {
  const { ng } = app as unknown as { ng?: AngularDebug };
  const nodes = new Map<string, SignalNode>();
  const edges = new Map<string, { from: string; to: string }>();
  if (!ng?.ɵgetSignalGraph) return { nodes: [], edges: [] };

  const seen = new Set<unknown>();
  for (const element of app.document.querySelectorAll('body *')) {
    const component = ng.getComponent(element);
    if (!component || seen.has(component.constructor)) continue;
    seen.add(component.constructor);

    const graph = ng.ɵgetSignalGraph(ng.getInjector(element));
    const idOf = (index: number) => {
      const { id, kind } = graph.nodes[index];
      return kind === 'template' ? `template of ${component.constructor.name}` : id;
    };
    graph.nodes.forEach(({ kind, label, value, epoch }, index) => {
      const isTemplate = kind === 'template';
      nodes.set(idOf(index), {
        id: idOf(index),
        kind,
        name: isTemplate ? component.constructor.name.replace(/^_/, '') : label || kind,
        value: isTemplate || kind === 'effect' ? '' : print(value),
        epoch,
      });
    });
    for (const { producer, consumer } of graph.edges) {
      const edge = { from: idOf(producer), to: idOf(consumer) };
      edges.set(`${edge.from}→${edge.to}`, edge);
    }
  }

  const kept = [...nodes.values()].slice(0, MAX_NODES);
  const ids = new Set(kept.map(({ id }) => id));
  return {
    nodes: kept,
    edges: [...edges.values()].filter(({ from, to }) => ids.has(from) && ids.has(to)),
  };
}

function print(value: unknown): string {
  if (typeof value === 'function') return 'function';
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

// THE PICTURE: signals on top, what is made from them below, templates and effects at the bottom

export const BOX = { width: 136, height: 66 };
const GAP = { x: 16, y: 40 };

export interface Picture {
  /** Room on the left for the lines that go around. */
  left: number;
  width: number;
  height: number;
  boxes: (SignalNode & { x: number; y: number })[];
  lines: { from: string; to: string; path: string }[];
}

export function drawGraph({ nodes, edges }: SignalGraph): Picture {
  const layers = layersOf({ nodes, edges });
  const widest = Math.max(0, ...layers.map((layer) => layer.length));
  const width = widest * (BOX.width + GAP.x) - GAP.x;

  const places = new Map<string, { x: number; y: number }>();
  layers.forEach((layer, row) => {
    const rowWidth = layer.length * (BOX.width + GAP.x) - GAP.x;
    // Close to what they read, so fewer lines cross
    const middle = (id: string) => {
      const above = edges.flatMap(({ from, to }) => (to === id ? (places.get(from)?.x ?? []) : []));
      return above.length ? above.reduce((sum, x) => sum + x, 0) / above.length : 0;
    };
    [...layer]
      .sort((a, b) => middle(a.id) - middle(b.id))
      .forEach(({ id }, column) =>
        places.set(id, {
          x: (width - rowWidth) / 2 + column * (BOX.width + GAP.x),
          y: row * (BOX.height + GAP.y),
        }),
      );
  });

  // A line to the next row goes straight down. A longer one goes around the boxes between, on the
  // side of its target, or left and right in turns
  let left = 0;
  let right = 0;
  let long = 0;
  const lines = edges.map(({ from, to }) => {
    const start = places.get(from)!;
    const end = places.get(to)!;
    const rows = Math.round((end.y - start.y) / (BOX.height + GAP.y));
    if (rows <= 1) {
      const [x1, y1] = [start.x + BOX.width / 2, start.y + BOX.height];
      const [x2, y2] = [end.x + BOX.width / 2, end.y];
      const bend = (y2 - y1) / 2;
      return { from, to, path: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}` };
    }
    const isRight = end.x === start.x ? long++ % 2 === 0 : end.x > start.x;
    const out = 14 + 14 * rows;
    const edge = isRight ? BOX.width : 0;
    const [x1, x2] = [start.x + edge, end.x + edge];
    const [y1, y2] = [start.y + BOX.height / 2, end.y + BOX.height / 2];
    const side = isRight ? Math.max(x1, x2) + out : Math.min(x1, x2) - out;
    if (isRight) right = Math.max(right, side - width);
    else left = Math.max(left, -side);
    return { from, to, path: `M${x1} ${y1}C${side} ${y1} ${side} ${y2} ${x2} ${y2}` };
  });

  return {
    left,
    width: Math.max(0, width) + left + right,
    height: Math.max(0, layers.length * (BOX.height + GAP.y) - GAP.y),
    boxes: nodes.map((node) => ({ ...node, ...places.get(node.id)! })),
    lines,
  };
}

function layersOf({ nodes, edges }: SignalGraph): SignalNode[][] {
  const isReader = ({ kind }: SignalNode) => kind === 'template' || kind === 'effect';
  const depths = new Map<string, number>();
  const depthOf = (id: string): number => {
    const known = depths.get(id);
    if (known !== undefined) return known;
    depths.set(id, 0); // a loop can't happen with signals, but must not hang the page
    const above = edges.filter(({ to }) => to === id).map(({ from }) => depthOf(from) + 1);
    const depth = Math.max(0, ...above);
    depths.set(id, depth);
    return depth;
  };

  const layers: SignalNode[][] = [];
  for (const node of nodes.filter((item) => !isReader(item))) {
    (layers[depthOf(node.id)] ??= []).push(node);
  }
  const readers = nodes.filter(isReader);
  return readers.length ? [...layers, readers] : layers;
}
