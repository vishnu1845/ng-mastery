import { debounce } from './debounce';

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('calls once, 300 ms after the last call', () => {
    const search = vi.fn();
    const typed = debounce(search, 300);
    typed('R');
    typed('Ra');
    typed('Ram');

    vi.advanceTimersByTime(299);
    expect(search).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(search).toHaveBeenCalledExactlyOnceWith('Ram');
  });
});
