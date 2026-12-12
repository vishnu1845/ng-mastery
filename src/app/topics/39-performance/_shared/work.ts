/** Keeps the main thread busy for `ms` milliseconds, like slow code would. */
export function busyWait(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // nothing: the point is to block
  }
}

/** Waits until the browser has painted the next frame. */
export function afterNextPaint(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

export const NAMES = [
  'Naruto',
  'Goku',
  'Mikasa',
  'Sasuke',
  'Itachi',
  'Kakashi',
  'Rock Lee',
  'Shikamaru',
  'Alex',
  'Alice',
  'Sarah',
  'Hinata',
];

export interface Task {
  id: number;
  title: string;
  owner: string;
}

/** `count` tasks, as new objects every time (like a fresh server response). */
export function makeTasks(count: number, from = 1): Task[] {
  return Array.from({ length: count }, (_, i) => {
    const id = from + i;
    return { id, title: `Task ${id}`, owner: NAMES[id % NAMES.length] };
  });
}
