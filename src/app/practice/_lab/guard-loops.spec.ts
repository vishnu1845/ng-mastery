import { guardLoops } from './guard-loops';

const run = (js: string): unknown => new Function(guardLoops(js))();

describe('guardLoops', () => {
  it.each(['while (true) {}', 'for (;;);', 'do {} while (true)'])('stops %s', (loop) => {
    expect(() => run(loop)).toThrow('This loop never ends');
  });

  it('leaves normal loops alone, nested, without braces, and with labels', () => {
    expect(
      run('let n = 0; for (const a of [1, 2]) for (const b of [3, 4]) n += a * b; return n'),
    ).toBe(21);
    expect(run('for (let i = 0; i < 9; i++) if (i === 4) return i')).toBe(4);
    expect(
      run(`let n = 0;
        outer: for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) { if (j === 1) continue outer; n++; } }
        return n`),
    ).toBe(3);
  });

  it('gives every run of an inner loop its own counter', () => {
    expect(
      run('let n = 0; for (let i = 0; i < 1000; i++) for (let j = 0; j < 1000; j++) n++; return n'),
    ).toBe(1_000_000);
  });
});
