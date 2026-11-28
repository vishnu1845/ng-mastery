import {
  distinctUntilChanged,
  filter,
  map,
  MonoTypeOperatorFunction,
  Observable,
  OperatorFunction,
  pipe,
  tap,
} from 'rxjs';

// 1. AN EXISTING OPERATOR WITH A NAME: drops null and undefined, and fixes the type
export function filterNil<T>(): OperatorFunction<T | null | undefined, T> {
  return filter((value): value is T => value != null);
}

// 2. SEVERAL OPERATORS IN ONE, with pipe() (the function, not the method)
export function searchTerm(minLength = 2): MonoTypeOperatorFunction<string> {
  return pipe(
    map((text) => text.trim().toLowerCase()),
    filter((text) => text.length >= minLength),
    distinctUntilChanged(),
  );
}

// 3. FROM SCRATCH: a function that takes the source and returns a new Observable
export function multiplyBy(factor: number): MonoTypeOperatorFunction<number> {
  return (source) =>
    new Observable<number>((subscriber) =>
      // return the inner subscription: unsubscribing the result then stops the source
      source.subscribe({
        next: (value) => subscriber.next(value * factor),
        error: (error) => subscriber.error(error),
        complete: () => subscriber.complete(),
      }),
    );
}

// ❌ THE SAME, BUT THE INNER SUBSCRIPTION IS NOT RETURNED: the source never stops
export function multiplyByLeaky(factor: number): MonoTypeOperatorFunction<number> {
  return (source) =>
    new Observable<number>((subscriber) => {
      source.subscribe({
        next: (value) => subscriber.next(value * factor),
        error: (error) => subscriber.error(error),
        complete: () => subscriber.complete(),
      });
    });
}

// 4. A DEBUG HELPER: logs every value with a label, changes nothing
export function debug<T>(
  label: string,
  log: (line: string) => void = console.log,
): MonoTypeOperatorFunction<T> {
  return tap({
    next: (value) => log(`[${label}] ${JSON.stringify(value)}`),
    error: (error: Error) => log(`[${label}] error: ${error.message}`),
    complete: () => log(`[${label}] complete`),
  });
}
