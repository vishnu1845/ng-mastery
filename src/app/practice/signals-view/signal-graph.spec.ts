import { drawGraph, readSignals, type SignalGraph } from './signal-graph';

const node = (id: string, kind = 'computed') => ({ id, kind, name: id, value: '1', epoch: 0 });
const CART: SignalGraph = {
  nodes: [node('App', 'template'), node('items', 'signal'), node('total'), node('subtotal')],
  edges: [
    { from: 'items', to: 'subtotal' },
    { from: 'subtotal', to: 'total' },
    { from: 'items', to: 'App' },
    { from: 'total', to: 'App' },
  ],
};

describe('Signal graph', () => {
  it('puts every node below everything it reads, and templates last', () => {
    const { boxes, lines } = drawGraph(CART);
    const y = Object.fromEntries(boxes.map((box) => [box.id, box.y]));
    expect(y['items']).toBeLessThan(y['subtotal']);
    expect(y['subtotal']).toBeLessThan(y['total']);
    expect(y['total']).toBeLessThan(y['App']);
    expect(lines).toHaveLength(4);
  });

  it('leads a line that skips a row around the boxes', () => {
    const { lines, left, width } = drawGraph(CART);
    const long = lines.find(({ from, to }) => from === 'items' && to === 'App')!;
    expect(long.path).toMatch(/^M136 33C(1[4-9]|2)\d 33/);
    expect(left + 136).toBeLessThan(width);
  });

  it('keeps the boxes of a row apart, and inside the picture', () => {
    const wide = {
      nodes: [node('a', 'signal'), node('b', 'signal'), node('c', 'signal'), node('sum')],
      edges: ['a', 'b', 'c'].map((from) => ({ from, to: 'sum' })),
    };
    const { boxes, width, height } = drawGraph(wide);
    const row = boxes.filter(({ y }) => y === 0).map(({ x }) => x);
    expect(new Set(row).size).toBe(3);
    expect(Math.max(...boxes.map(({ x }) => x + 136))).toBeLessThanOrEqual(width);
    expect(Math.max(...boxes.map(({ y }) => y + 66))).toBeLessThanOrEqual(height);
  });

  it('is empty without signals, or without a running app', () => {
    expect(drawGraph({ nodes: [], edges: [] })).toMatchObject({ boxes: [], lines: [], height: 0 });
    expect(readSignals({} as Window).nodes).toEqual([]);
  });
});
