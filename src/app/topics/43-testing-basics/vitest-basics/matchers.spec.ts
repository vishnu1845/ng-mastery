// The matchers the lesson runs in your browser, as a real Vitest file (`npm test` runs it).

describe('matchers', () => {
  it('toBe compares with Object.is', () => {
    expect(1 + 1).toBe(2);
  });

  it('toEqual compares the content', () => {
    expect({ name: 'Naruto', rank: 'Genin' }).toEqual({ name: 'Naruto', rank: 'Genin' });
  });

  it('toBeCloseTo for decimals', () => {
    expect(0.1 + 0.2).toBeCloseTo(0.3);
  });

  it('toThrow for errors', () => {
    expect(() => JSON.parse('{')).toThrow(SyntaxError);
  });

  it('vi.fn() records every call', () => {
    const notify = vi.fn();
    ['Goku', 'Vegeta'].forEach((name) => notify(name));

    expect(notify).toHaveBeenCalledTimes(2);
    expect(notify).toHaveBeenLastCalledWith('Vegeta');
  });
});
