import { Observable } from 'rxjs';

// SHARED BY THE COMBINATION LESSONS: pretend HTTP calls with a known delay

/**
 * Emits `value` after `ms`, then completes, like one HTTP response.
 * `onCancel` runs if it is unsubscribed before the response arrives.
 */
export function fakeRequest<T>(value: T, ms: number, onCancel?: () => void): Observable<T> {
  return new Observable<T>((subscriber) => {
    let done = false;
    const id = setTimeout(() => {
      done = true;
      subscriber.next(value);
      subscriber.complete();
    }, ms);
    return () => {
      clearTimeout(id);
      if (!done) onCancel?.();
    };
  });
}

/** Fails with `message` after `ms`, like an HTTP 500. */
export function failingRequest(message: string, ms: number): Observable<never> {
  return new Observable<never>((subscriber) => {
    const id = setTimeout(() => subscriber.error(new Error(message)), ms);
    return () => clearTimeout(id);
  });
}

/** Resolves after `ms`. */
export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Shows an array value in a marble as "a1,b1". */
export const joined = (values: unknown[]) => values.join(',');

/** Subscribes and resolves with "what came, then how it ended". */
export function outcome(source$: Observable<unknown>, giveUpAfter = 2000): Promise<string> {
  return new Promise((resolve) => {
    const got: string[] = [];
    const subscription = source$.subscribe({
      next: (value) => got.push(JSON.stringify(value)),
      error: (error: Error) =>
        resolve(`${got.join(', ') || 'no value'}, then error: ${error.message}`),
      complete: () => resolve(`${got.join(', ') || 'no value'}, then complete`),
    });
    setTimeout(() => {
      subscription.unsubscribe();
      resolve(`${got.join(', ') || 'nothing'} after ${giveUpAfter} ms: still waiting`);
    }, giveUpAfter);
  });
}
