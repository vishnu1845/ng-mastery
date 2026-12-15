/** Calls `fn` once, `ms` after the last call. The classic search-box helper. */
export function debounce<T>(fn: (value: T) => void, ms: number): (value: T) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (value: T) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(value), ms);
  };
}
